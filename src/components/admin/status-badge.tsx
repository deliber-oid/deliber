import { topicStatusLabel } from "@/lib/topic-lifecycle";
import { cn } from "@/lib/utils";
import type { TopicStatus } from "@/types/domain";

const tones: Record<TopicStatus, string> = {
  draft: "bg-[#FFF3E8] text-[#9A4E12]",
  active: "bg-[#E7F6EE] text-[#146C36]",
  closed: "bg-[#F4F4F4] text-[#5C5C5C]",
};

const dots: Record<TopicStatus, string> = {
  draft: "bg-[#E8873A]",
  active: "bg-[#146C36]",
  closed: "bg-[#8A8A8A]",
};

export function StatusBadge({ status }: { status: TopicStatus }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", tones[status])}>
      <span className={cn("size-1.5 rounded-full", dots[status])} aria-hidden="true" />
      {topicStatusLabel(status)}
    </span>
  );
}
