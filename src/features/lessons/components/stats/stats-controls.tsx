import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  STATS_SORTS,
  STATS_VIEWS,
  type StatsParams,
  type StatsVersion,
  statsHref,
} from "../../domain/stats";
import { statsCopy as t } from "../../messages";

/**
 * Version picker: a GET form (the URL is the state), so it also works
 * before hydration. The sort and the view ride along in hidden fields.
 */
export function VersionPicker({
  lessonId,
  versions,
  selected,
  currentId,
  params: { sort, view },
}: {
  lessonId: number;
  versions: readonly StatsVersion[];
  selected: number;
  currentId: number | null;
  params: StatsParams;
}) {
  return (
    <Form
      action={`/admin/lessons/${lessonId}/stats`}
      prefetch={false}
      scroll={false}
      // Remount on navigation so the select shows the version in the URL.
      key={selected}
      aria-label={t.versionPicker}
      className="flex flex-wrap items-end gap-2"
    >
      <div className="grid min-w-0 gap-1.5">
        <Label htmlFor="stats-version">{t.versionLabel}</Label>
        <Select
          id="stats-version"
          name="version"
          defaultValue={String(selected)}
        >
          {versions.map((v) => (
            <option key={v.id} value={v.id}>
              {t.versionOption(v.version, v.attempts, v.id === currentId)}
            </option>
          ))}
        </Select>
      </div>
      {sort !== "order" && <input type="hidden" name="sort" value={sort} />}
      {view !== "questions" && <input type="hidden" name="view" value={view} />}
      <Button type="submit" variant="secondary">
        {t.versionSubmit}
      </Button>
    </Form>
  );
}

/** Links that look like a segmented control (the choice is in the URL). */
function Segmented({
  label,
  items,
}: {
  label: string;
  items: { key: string; text: string; href: string; active: boolean }[];
}) {
  return (
    <nav aria-label={label} className="flex w-fit rounded-full bg-muted p-1">
      {items.map(({ key, text, href, active }) => (
        <Link
          key={key}
          href={href}
          prefetch={false}
          scroll={false}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex h-9 items-center rounded-full px-3.5 font-medium text-sm transition-[background-color,color,box-shadow] duration-150",
            active
              ? "bg-surface text-foreground shadow-card"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {text}
        </Link>
      ))}
    </nav>
  );
}

type ToggleProps = { lessonId: number; params: StatsParams };

/** "Theo thứ tự" / "Khó nhất trước". */
export function SortToggle({ lessonId, params }: ToggleProps) {
  return (
    <Segmented
      label={t.sortLabel}
      items={STATS_SORTS.map((sort) => ({
        key: sort,
        text: t.sorts[sort],
        href: statsHref(lessonId, params, { sort }),
        active: params.sort === sort,
      }))}
    />
  );
}

/** "Theo câu" / "Theo học sinh" (B-16). */
export function ViewToggle({ lessonId, params }: ToggleProps) {
  return (
    <Segmented
      label={t.viewLabel}
      items={STATS_VIEWS.map((view) => ({
        key: view,
        text: t.views[view],
        href: statsHref(lessonId, params, { view }),
        active: params.view === view,
      }))}
    />
  );
}
