import type { LucideIcon } from "lucide-react";

type NoticeProps = {
  icon: LucideIcon;
  children: React.ReactNode;
  /** Buttons on the right; on phones they wrap below the text. */
  actions: React.ReactNode;
};

/** A one-line notice above the board's cards (demo data, backup reminder). */
export function Notice({ icon: Icon, children, actions }: NoticeProps) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border bg-card px-3 py-2 text-sm">
      <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      {/* Wide enough to stay on one or two lines; on phones the buttons wrap below instead. */}
      <p className="min-w-48 flex-1">{children}</p>
      <div className="ml-auto flex flex-wrap gap-2">{actions}</div>
    </div>
  );
}
