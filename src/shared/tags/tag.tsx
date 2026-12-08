import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { messages } from "@/shared/i18n";

/** `stack`: skills, quiet and filled. `luecke`: gaps, dashed with a warning icon, distinct from status colours. */
export type TagVariant = "stack" | "luecke";

const VARIANT_CLASS = {
  stack: "bg-muted",
  luecke: "gap-1 border border-dashed border-input",
} satisfies Record<TagVariant, string>;

type TagProps = { variant: TagVariant; children: ReactNode; className?: string };

export function Tag({ variant, children, className }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex h-6 max-w-full items-center rounded-md px-2 text-xs font-medium text-foreground",
        VARIANT_CLASS[variant],
        className,
      )}
    >
      {variant === "luecke" && (
        <>
          <TriangleAlert aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="sr-only">{messages.card.lueckeSr} </span>
        </>
      )}
      {children}
    </span>
  );
}

export function TagList({ tags, variant }: { tags: readonly string[]; variant: TagVariant }) {
  return (
    <ul className="flex flex-wrap gap-1.5" role="list">
      {tags.map((t) => (
        <li key={t} className="flex max-w-full">
          <Tag variant={variant}>
            <span className="truncate">{t}</span>
          </Tag>
        </li>
      ))}
    </ul>
  );
}
