import "server-only";
import { type SQL, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db/client";
import type { Owner } from "@/features/lessons/ownership";
import { tags } from "@/lib/cache-tags";
import {
  ATTENTION_LESSONS,
  type ClassAttention,
  findAttention,
  type OverviewAttention,
} from "./domain/attention";
import {
  type ClassReportData,
  REPORT_STUDENT_CAP,
  type ReportMark,
} from "./domain/report";

/**
 * The class report and "Cần chú ý" (B-04). One statement per page. It starts
 * from the classes the reader may see (`scope`), so another teacher's class
 * yields no row, and a teacher only ever reads marks on lessons they own
 * (ADR-009; an admin may have given someone else's lesson to the class).
 * Never selects a phone or a date of birth: these rows get printed.
 */

type Row = Record<string, unknown>;

// postgres.js returns an array, PGlite returns { rows }.
const rowsOf = (result: unknown): Row[] =>
  (Array.isArray(result)
    ? result
    : (result as { rows: unknown[] }).rows) as Row[];
const json = (v: unknown): Row[] =>
  v == null ? [] : ((typeof v === "string" ? JSON.parse(v) : v) as Row[]);

const date = (epoch: unknown) => new Date(Number(epoch) * 1000);
const score = (v: unknown) => (v == null ? null : Number(v));

type Window = { limit: number; since: Date | null; before: Date | null };

/**
 * Classes matching `scope`, each with its newest `limit` lessons given in the
 * window, its active students, and one compact mark per (student, lesson)
 * submitted. `viewerId` null reads every lesson of the class (an admin).
 *
 * Indexes: `classes` by primary key or `classes_owner_created_idx`,
 * `class_lessons` and `class_members` by primary key prefix (class_id),
 * `attempts_lesson_submitted_idx` once per lesson shown.
 */
async function loadClassData(
  scope: SQL,
  viewerId: string | null,
  { limit, since, before }: Window,
): Promise<ClassReportData[]> {
  const from = since?.toISOString() ?? null;
  const to = before?.toISOString() ?? null;
  const result = await db.execute(sql`
    with cls as (
      select c.id, c.name, c.subject, c.grade, c.created_at,
        c.archived_at is not null as archived, t.full_name as teacher
      from classes c
      join users t on t.id = c.owner_id
      where ${scope}
    ), given as (
      select g.* from (
        select cl.class_id, l.id, l.title, l.status, cl.created_at,
          l.config->>'startsAt' as starts_at,
          count(*) over (partition by cl.class_id)::int as total,
          row_number() over (partition by cl.class_id
            order by cl.created_at desc, l.id desc) as n
        from cls
        join class_lessons cl on cl.class_id = cls.id
        join lessons l on l.id = cl.lesson_id
        where l.deleted_at is null
          and l.status <> 'draft'
          and (${viewerId}::uuid is null or l.owner_id = ${viewerId}::uuid)
          and (${from}::timestamptz is null or cl.created_at >= ${from}::timestamptz)
          and (${to}::timestamptz is null or cl.created_at < ${to}::timestamptz)
      ) g
      where g.n <= ${limit}
    ), pupils as (
      select p.* from (
        select m.class_id, u.id, u.full_name, u.class_name, m.created_at,
          row_number() over (partition by m.class_id order by u.id) as n
        from cls
        join class_members m on m.class_id = cls.id and m.status = 'active'
        join users u on u.id = m.user_id
        where u.role = 'student' and u.status = 'active'
      ) p
      where p.n <= ${REPORT_STUDENT_CAP}
    ), marks as (
      select p.class_id, p.id as user_id, g.id as lesson_id,
        (array_agg(a.score10 order by a.submitted_at desc nulls last))[1] as latest,
        max(a.score10) as best,
        count(*)::int as tries,
        max(a.submitted_at) as at
      from given g
      join attempts a on a.lesson_id = g.id and a.status = 'submitted'
      join pupils p on p.class_id = g.class_id and p.id = a.user_id
      group by p.class_id, p.id, g.id
    ), sheets as (
      select class_id, user_id,
        jsonb_agg(jsonb_build_array(lesson_id, latest, best, tries,
          extract(epoch from at)::bigint)) as marks
      from marks
      group by class_id, user_id
    )
    select cls.id, cls.name, cls.subject, cls.grade, cls.archived, cls.teacher,
      (select jsonb_agg(jsonb_build_object(
          'id', g.id, 'title', g.title, 'open', g.status = 'published',
          'given', extract(epoch from g.created_at),
          'starts', g.starts_at, 'total', g.total) order by g.n desc)
        from given g where g.class_id = cls.id) as lessons,
      (select jsonb_agg(jsonb_build_object(
          'id', p.id, 'name', p.full_name, 'school', p.class_name,
          'joined', extract(epoch from p.created_at),
          'marks', s.marks))
        from pupils p
        left join sheets s on s.class_id = p.class_id and s.user_id = p.id
        where p.class_id = cls.id) as students
    from cls
    order by cls.created_at desc, cls.id desc
  `);
  return rowsOf(result).map((r): ClassReportData => {
    const lessons = json(r.lessons);
    return {
      id: Number(r.id),
      name: String(r.name),
      subject: String(r.subject),
      grade: r.grade == null ? null : Number(r.grade),
      archived: Boolean(r.archived),
      teacherName: String(r.teacher),
      lessonsInRange: Number(lessons[0]?.total ?? 0),
      lessons: lessons.map((l) => ({
        id: Number(l.id),
        title: String(l.title),
        givenAt: date(l.given),
        opensAt: l.starts == null ? null : new Date(String(l.starts)),
        open: Boolean(l.open),
      })),
      students: json(r.students).map((s) => ({
        id: String(s.id),
        fullName: String(s.name),
        schoolClass: s.school == null ? null : String(s.school),
        joinedAt: date(s.joined),
        marks: new Map(
          ((s.marks ?? []) as unknown[][]).map(
            ([lesson, latest, best, tries, at]): [number, ReportMark] => [
              Number(lesson),
              {
                latest: score(latest),
                best: score(best),
                tries: Number(tries),
                at: date(at),
              },
            ],
          ),
        ),
      })),
    };
  });
}

/**
 * One of the reader's classes with its marks; null for another teacher's.
 * Per request and uncached, like the class page: a removed student or a
 * deleted attempt goes at once.
 */
export async function getClassReport(
  owner: Owner,
  classId: number,
  window: Window,
): Promise<ClassReportData | null> {
  const viewerId = owner.role === "admin" ? null : owner.id;
  const [report] = await loadClassData(
    sql`c.id = ${classId}::bigint and (${viewerId}::uuid is null or c.owner_id = ${viewerId}::uuid)`,
    viewerId,
    window,
  );
  return report ?? null;
}

const RECENT: Window = { limit: ATTENTION_LESSONS, since: null, before: null };

/** "Cần chú ý" of one class; null for another teacher's. */
export async function getClassAttention(
  owner: Owner,
  classId: number,
  now: Date,
): Promise<ClassAttention | null> {
  const data = await getClassReport(owner, classId, RECENT);
  return data && findAttention(data, now);
}

/**
 * "Cần chú ý" on `/admin`: the open classes this person teaches (for an
 * admin too: their own, not every teacher's). Shared-cached per teacher with
 * the rest of the overview, 5 minutes.
 */
export async function getTeacherAttention(
  teacherId: string,
): Promise<OverviewAttention[]> {
  "use cache";
  cacheTag(tags.adminOverview);
  cacheLife({ stale: 60, revalidate: 300, expire: 600 });
  return loadTeacherAttention(teacherId, new Date());
}

export async function loadTeacherAttention(
  teacherId: string,
  now: Date,
): Promise<OverviewAttention[]> {
  const classes = await loadClassData(
    sql`c.owner_id = ${teacherId}::uuid and c.archived_at is null`,
    teacherId,
    RECENT,
  );
  return classes.flatMap((c) => {
    const { students } = findAttention(c, now);
    return students.length
      ? [{ classId: c.id, className: c.name, students }]
      : [];
  });
}
