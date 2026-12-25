import { describe, expect, it } from "vitest";
import { catalog } from "@/content/ly-thuyet/catalog";
import { type LessonRef, lessonPlace } from "./chapters";
import {
  chapterCoverage,
  chapterState,
  knowledgeMap,
  type LessonMarks,
  MIN_QUESTIONS,
  switchClosed,
} from "./mastery";

const lesson = (over: Partial<LessonRef>): LessonRef => ({
  title: "Đề số 1",
  chapter: null,
  grade: 12,
  tags: [],
  ...over,
});
const placeOf = (over: Partial<LessonRef>) =>
  lessonPlace(catalog, lesson(over))?.chapter ?? null;

let id = 0;
const marks = (over: Partial<LessonMarks>): LessonMarks => ({
  ...lesson({}),
  lessonId: ++id,
  type: "mcq",
  questions: 10,
  earned: 5,
  points: 10,
  mistakes: 0,
  ...over,
});

describe("lessonPlace", () => {
  it("believes the chapter the teacher set, then the title", () => {
    expect(placeOf({ chapter: "Khí lí tưởng" })).toBe("12/khi-li-tuong");
    // The old programme had oscillations in grade 12.
    expect(placeOf({ chapter: "Dao động cơ" })).toBe("11/dao-dong");
    expect(placeOf({ chapter: "Khí lí tưởng", title: "Con lắc đơn" })).toBe(
      "12/khi-li-tuong",
    );
    expect(placeOf({ title: "Con lắc lò xo - buổi 2" })).toBe("11/dao-dong");
    expect(placeOf({ chapter: "Dòng điện không đổi", grade: 11 })).toBe(
      "11/dong-dien",
    );
  });

  it("points at the page of the title, inside that chapter only", () => {
    expect(
      lessonPlace(
        catalog,
        lesson({ chapter: "Dao động", title: "Con lắc đơn", grade: 11 }),
      )?.topic,
    ).toBe("bai-3-con-lac-don");
    expect(
      lessonPlace(
        catalog,
        lesson({ chapter: "Khí lí tưởng", title: "Con lắc đơn" }),
      )?.topic,
    ).toBeNull();
  });

  it("reads both spellings of kỳ and lý", () => {
    expect(placeOf({ title: "Tốc độ góc, chu kỳ", grade: 10 })).toBe(
      "10/chuyen-dong-tron",
    );
    expect(placeOf({ title: "Định lý động năng", grade: 10 })).toBe(
      "10/nang-luong",
    );
  });

  it("uses tags only when they agree", () => {
    expect(placeOf({ tags: ["giữa kì", "Dao động"], grade: 11 })).toBe(
      "11/dao-dong",
    );
    expect(placeOf({ tags: ["Dao động", "Sóng"], grade: 11 })).toBeNull();
  });

  it("knows the chapter names of the old programme", () => {
    for (const [name, place] of [
      ["Lượng tử ánh sáng", "12/chuyen-de"],
      ["Tính chất sóng của ánh sáng", "11/song"],
      ["Sóng ánh sáng", "11/song"],
      ["Dao động và sóng điện từ", "12/doc-them"],
      ["Dao động cơ", "11/dao-dong"],
      ["Nhiệt học", "12/vat-li-nhiet"],
      ["Động học chất điểm", "10/chuyen-dong"],
      ["Động lực học chất điểm", "10/luc-va-dong-luc-hoc"],
      ["Cân bằng của vật rắn", "10/luc-va-dong-luc-hoc"],
      ["Các định luật bảo toàn", "10/nang-luong"],
    ] as const) {
      expect(placeOf({ chapter: name }), name).toBe(place);
      expect(placeOf({ title: `Luyện tập ${name}` }), name).toBe(place);
      expect(placeOf({ tags: [name] }), name).toBe(place);
    }
    expect(placeOf({ title: "Động học phân tử chất khí" })).toBe(
      "12/khi-li-tuong",
    );
  });

  it("reads the tag chuong2 as the grade's second chapter", () => {
    const tags = ["chuong2", "lt12"];
    expect(placeOf({ tags })).toBe("12/khi-li-tuong");
    expect(placeOf({ tags, grade: 11 })).toBe("11/song");
    // The title still says more than the number.
    expect(placeOf({ tags, title: "Phóng xạ" })).toBe("12/hat-nhan-nguyen-tu");
    for (const mixed of [["chuong34"], ["chuong1", "chuong2"], ["chuong5"]])
      expect(placeOf({ tags: mixed })).toBeNull();
    expect(placeOf({ tags, grade: null })).toBeNull();
    expect(placeOf({ tags, grade: 9 })).toBeNull();
  });

  it("leaves mixed tests and the subject's own name out", () => {
    expect(placeOf({ title: "KT CK1 K12 25-26" })).toBeNull();
    expect(placeOf({ chapter: "Vật lí" })).toBeNull();
    expect(placeOf({ chapter: "Vật Lý" })).toBeNull();
    expect(placeOf({ title: "Đề thi thử Vật lý 12 số 3" })).toBeNull();
    expect(placeOf({ chapter: "Vật lý nhiệt" })).toBe("12/vat-li-nhiet");
    expect(placeOf({ chapter: "Đề thi thử" })).toBeNull();
    expect(lessonPlace([], lesson({ chapter: "Sóng" }))).toBeNull();
  });

  it("answers the same from memory", () => {
    const l = lesson({ chapter: "Sóng", grade: 11 });
    expect(lessonPlace(catalog, l)).toBe(lessonPlace(catalog, { ...l }));
    for (let i = 0; i < 2100; i++)
      lessonPlace([], lesson({ title: `Đề ${i}` }));
    expect(lessonPlace([], lesson({ title: "Đề 1" }))).toBeNull();
  });
});

describe("chapterState", () => {
  it("never judges on too few answers", () => {
    expect(chapterState(0, 0)).toBe("untouched");
    expect(chapterState(MIN_QUESTIONS - 1, 0)).toBe("measuring");
    expect(chapterState(MIN_QUESTIONS - 1, 1)).toBe("measuring");
    expect(chapterState(MIN_QUESTIONS, 0)).toBe("weak");
  });

  it("splits at 50% and 80%", () => {
    expect(chapterState(20, 0.4999)).toBe("weak");
    expect(chapterState(20, 0.5)).toBe("growing");
    expect(chapterState(20, 0.7999)).toBe("growing");
    expect(chapterState(20, 0.8)).toBe("strong");
  });
});

describe("knowledgeMap", () => {
  const chapter = (map: ReturnType<typeof knowledgeMap>, key: string) =>
    [...map.own.chapters, ...map.others.flatMap((g) => g.chapters)].find(
      (c) => c.key === key,
    );

  it("shows every chapter of my grade before the first test", () => {
    const map = knowledgeMap(catalog, [], 11);
    expect(map.own.grade).toBe(11);
    expect(map.own.chapters.map((c) => c.title)).toEqual([
      "Dao động",
      "Sóng",
      "Điện trường",
      "Dòng điện, mạch điện",
    ]);
    expect(map.own.chapters[0]).toMatchObject({
      number: 1,
      state: "untouched",
      accuracy: null,
      questions: 0,
      practice: null,
      lab: "spring",
      theory: {
        title: "Dao động điều hòa",
        href: "/ly-thuyet/11/dao-dong/bai-1-dao-dong-dieu-hoa",
      },
    });
    expect(map).toMatchObject({ others: [], unplaced: [], next: null });
  });

  it("keeps electives off the map until I work on them", () => {
    const titles = (rows: LessonMarks[]) =>
      knowledgeMap(catalog, rows, 12).own.chapters.map((c) => c.title);
    const core = [
      "Vật lí nhiệt",
      "Khí lí tưởng",
      "Từ trường",
      "Vật lí hạt nhân và phóng xạ",
    ];
    expect(titles([])).toEqual(core);
    expect(titles([marks({ chapter: "Chuyên đề học tập" })])).toEqual([
      ...core,
      "Chuyên đề học tập",
    ]);
  });

  it("sums the lessons of a chapter by points", () => {
    const map = knowledgeMap(
      catalog,
      [
        marks({ chapter: "Khí lí tưởng", questions: 6, earned: 1, points: 2 }),
        marks({ chapter: "Khí lý tưởng", questions: 4, earned: 6, points: 6 }),
      ],
      12,
    );
    // Both spellings of "lí" are the same chapter.
    expect(chapter(map, "12/khi-li-tuong")).toMatchObject({
      questions: 10,
      accuracy: 7 / 8,
      state: "strong",
    });
  });

  it("gives no percentage for too few answers", () => {
    const map = knowledgeMap(
      catalog,
      [marks({ chapter: "Khí lí tưởng", questions: 3, earned: 0 })],
      12,
    );
    expect(chapter(map, "12/khi-li-tuong")).toMatchObject({
      state: "measuring",
      accuracy: null,
      questions: 3,
    });
    expect(map.next?.key).toBe("12/khi-li-tuong");
  });

  it("adds the chapters of other grades I worked on, and further reading", () => {
    const map = knowledgeMap(
      catalog,
      [
        marks({ chapter: "Dao động cơ" }),
        marks({ title: "Hiệu ứng Doppler", grade: 11 }),
        marks({ title: "KT CK1 K12 25-26" }),
      ],
      12,
    );
    expect(map.own.chapters.every((c) => c.state === "untouched")).toBe(true);
    expect(map.others).toHaveLength(1);
    expect(map.others[0]?.chapters.map((c) => c.key)).toEqual([
      "11/dao-dong",
      "11/doc-them",
    ]);
    expect(map.unplaced.map((r) => r.title)).toEqual(["KT CK1 K12 25-26"]);
  });

  it("opens the theory page I did worst on, with its experiment", () => {
    const map = knowledgeMap(
      catalog,
      [
        marks({ title: "Con lắc lò xo", chapter: "Dao động", earned: 9 }),
        marks({ title: "Con lắc đơn", chapter: "Dao động", earned: 2 }),
        marks({ title: "Đề số 3", chapter: "Dao động", earned: 0 }),
        marks({ title: "Dao động điều hòa", chapter: "Dao động", earned: 4 }),
      ],
      11,
    );
    expect(chapter(map, "11/dao-dong")).toMatchObject({
      theory: {
        title: "Con lắc đơn",
        href: "/ly-thuyet/11/dao-dong/bai-3-con-lac-don",
      },
      lab: "pendulum",
    });
  });

  it("links to the mistakes under the name /review knows, each lesson once", () => {
    const shared = { lessonId: 900, chapter: "Sóng cơ", mistakes: 4 };
    const map = knowledgeMap(
      catalog,
      [
        marks(shared),
        marks({ ...shared, type: "tf" }),
        marks({ chapter: "Sóng", mistakes: 3 }),
        marks({ title: "Sóng dừng", chapter: null, mistakes: 9 }),
      ],
      11,
    );
    expect(chapter(map, "11/song")?.practice).toEqual({
      count: 4,
      href: "/review?chapter=S%C3%B3ng+c%C6%A1",
    });
  });

  it("puts the weakest measured chapter first", () => {
    const map = knowledgeMap(
      catalog,
      [
        marks({ chapter: "Dao động", earned: 6 }),
        marks({ chapter: "Sóng", earned: 3 }),
        marks({ chapter: "Điện trường", earned: 1 }),
        marks({ chapter: "Dòng điện, mạch điện", questions: 2, earned: 0 }),
      ],
      11,
    );
    expect(map.next?.title).toBe("Điện trường");
    const strong = knowledgeMap(
      catalog,
      [marks({ chapter: "Sóng", earned: 10 })],
      11,
    );
    expect(strong.next).toBeNull();
  });

  it("chooses a grade for a student without one", () => {
    expect(knowledgeMap(catalog, [], null).own.grade).toBe(12);
    expect(
      knowledgeMap(catalog, [marks({ chapter: "Động lượng" })], null).own.grade,
    ).toBe(10);
    expect(knowledgeMap([], [], null).own).toEqual({ grade: 12, chapters: [] });
  });

  it("guards zero points", () => {
    const map = knowledgeMap(
      catalog,
      [marks({ chapter: "Sóng", points: 0, earned: 0 })],
      11,
    );
    expect(chapter(map, "11/song")?.accuracy).toBe(0);
  });
});

describe("switchClosed", () => {
  it("closes with the answers and stops there", () => {
    expect(switchClosed({ questions: 0 })).toBe(0);
    expect(switchClosed({ questions: MIN_QUESTIONS / 2 })).toBe(0.5);
    expect(switchClosed({ questions: 99 })).toBe(1);
  });
});

describe("chapterCoverage", () => {
  it("counts my grade's chapters with a finished lesson", () => {
    const coverage = chapterCoverage(
      catalog,
      [
        lesson({ chapter: "Sóng", grade: 11 }),
        lesson({ title: "Sóng dừng", grade: 11 }),
        lesson({ chapter: "Khí lí tưởng" }),
        lesson({ title: "KT CK1" }),
      ],
      11,
    );
    expect(coverage).toMatchObject({ grade: 11, done: 1, total: 4 });
    expect(coverage?.chapters.filter((c) => c.done)).toEqual([
      { title: "Sóng", done: true },
    ]);
  });

  it("is null without a grade in the catalog", () => {
    expect(chapterCoverage(catalog, [], null)).toBeNull();
  });
});
