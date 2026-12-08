import { cn } from "@/shared/lib/utils";
import type { Status } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";
import { STATUS_META, TONE_CLASSES } from "@/shared/status/meta";

type StatusBadgeProps = {
  status: Status;
  size?: "sm" | "md";
  className?: string;
};

/** Icon + label + tone colour, so status never depends on colour alone. */
export function StatusBadge({ status, size = "sm", className }: StatusBadgeProps) {
  const { tone, icon: Icon } = STATUS_META[status];
  return (
    <span
      data-tone={tone}
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full font-medium whitespace-nowrap",
        size === "sm" ? "h-6 px-2 text-xs" : "h-7 px-2.5 text-sm",
        TONE_CLASSES[tone],
        className,
      )}
    >
      <Icon aria-hidden className={size === "sm" ? "size-3.5" : "size-4"} strokeWidth={2.25} />
      {messages.status[status]}
    </span>
  );
}
