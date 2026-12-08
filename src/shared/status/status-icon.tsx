import type { Status } from "@/shared/data/schema";
import { cn } from "@/shared/lib/utils";
import { STATUS_META, TONE_CLASSES } from "./meta";

type Size = "sm" | "md";

const SIZES = {
  sm: { box: "size-5", icon: "size-3", stroke: 2.5 },
  md: { box: "size-6", icon: "size-3.5", stroke: 2.25 },
} satisfies Record<Size, { box: string; icon: string; stroke: number }>;

type StatusIconProps = { status: Status; size?: Size; className?: string };

/** The status icon on a round, tone-coloured background. Decorative: the label sits next to it. */
export function StatusIcon({ status, size = "sm", className }: StatusIconProps) {
  const { tone, icon: Icon } = STATUS_META[status];
  const s = SIZES[size];
  return (
    <span
      aria-hidden
      className={cn("flex shrink-0 items-center justify-center rounded-full", s.box, TONE_CLASSES[tone], className)}
    >
      <Icon className={s.icon} strokeWidth={s.stroke} />
    </span>
  );
}
