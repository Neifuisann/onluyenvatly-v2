import { Badge } from "@/components/ui/badge";
import { adminLessonsCopy as t } from "../../messages";

const tone = {
  draft: "neutral",
  published: "success",
  archived: "accent",
} as const;

/** "Nháp" / "Đã xuất bản" / "Lưu trữ": a dot plus text, never color alone. */
export function LessonStatusBadge({
  status,
  className,
}: {
  status: keyof typeof tone;
  className?: string;
}) {
  return (
    <Badge tone={tone[status]} dot className={className}>
      {t.statuses[status]}
    </Badge>
  );
}
