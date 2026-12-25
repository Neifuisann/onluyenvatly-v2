import { ChevronDown } from "lucide-react";
import Form from "next/form";
import { SegmentedNav } from "@/components/segmented-nav";
import { Button } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  hasDates,
  REPORT_RANGES,
  REPORT_SCORES,
  REPORT_SORTS,
  type ReportParams,
  reportHref,
} from "../../domain/report";
import { reportCopy as t } from "../../report-copy";

function Choice({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span aria-hidden className="font-medium text-sm">
        {label}
      </span>
      {children}
    </div>
  );
}

/**
 * Which lessons, which score, which order. The URL is the state: links for
 * the common choices, a GET form for the dates, so it works unhydrated.
 */
export function ReportControls({
  classId,
  params: p,
}: {
  classId: number;
  params: ReportParams;
}) {
  const dated = hasDates(p);
  return (
    <div
      className={cn(cardClass, "flex flex-col gap-4 p-4 sm:p-5 print:hidden")}
    >
      <div className="flex flex-wrap gap-x-6 gap-y-4">
        <Choice label={t.rangeLabel}>
          <SegmentedNav
            label={t.rangeLabel}
            items={REPORT_RANGES.map((range) => ({
              key: range,
              label: t.ranges[range],
              href: reportHref(classId, p, { range }),
              active: !dated && p.range === range,
            }))}
          />
        </Choice>
        <Choice label={t.scoreLabel}>
          <SegmentedNav
            label={t.scoreLabel}
            items={REPORT_SCORES.map((score) => ({
              key: score,
              label: t.scores[score],
              href: reportHref(classId, p, { score }),
              active: p.score === score,
            }))}
          />
        </Choice>
        <Choice label={t.sortLabel}>
          <SegmentedNav
            label={t.sortLabel}
            items={REPORT_SORTS.map((sort) => ({
              key: sort,
              label: t.sorts[sort],
              href: reportHref(classId, p, { sort }),
              active: p.sort === sort,
            }))}
          />
        </Choice>
      </div>
      <details open={dated} className="group">
        <summary className="-my-1.5 flex min-h-11 w-fit cursor-pointer list-none items-center gap-1 font-medium text-primary text-sm hover:underline [&::-webkit-details-marker]:hidden">
          {t.dates}
          <ChevronDown
            aria-hidden
            className="size-4 transition-transform group-open:rotate-180"
          />
        </summary>
        <Form
          action={`/admin/classes/${classId}/report`}
          prefetch={false}
          scroll={false}
          key={`${p.from}:${p.to}`}
          aria-label={t.dates}
          className="flex flex-wrap items-end gap-3 pt-1"
        >
          {(["from", "to"] as const).map((name) => (
            <div
              key={name}
              className="grid min-w-36 flex-1 gap-1.5 sm:flex-none"
            >
              <Label htmlFor={`report-${name}`}>{t[name]}</Label>
              <Input
                id={`report-${name}`}
                name={name}
                type="date"
                min="2000-01-01"
                max="2100-12-31"
                defaultValue={p[name] ?? ""}
              />
            </div>
          ))}
          {p.score !== "latest" && (
            <input type="hidden" name="score" value={p.score} />
          )}
          {p.sort !== "name" && (
            <input type="hidden" name="sort" value={p.sort} />
          )}
          <Button type="submit" variant="secondary" className="h-12">
            {t.apply}
          </Button>
        </Form>
      </details>
    </div>
  );
}
