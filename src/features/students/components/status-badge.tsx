import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { StudentStatus } from "../domain/list";
import { studentsCopy as t } from "../messages";

const tone = {
  pending: "warning",
  active: "success",
  rejected: "danger",
  disabled: "neutral",
} as const satisfies Record<StudentStatus, BadgeProps["tone"]>;

/** Status chip; the word carries the meaning, the color only reinforces it. */
export function StatusBadge({
  status,
  className,
}: {
  status: StudentStatus;
  className?: string;
}) {
  return (
    <Badge tone={tone[status]} dot className={className}>
      {t.statuses[status]}
    </Badge>
  );
}
