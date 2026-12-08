import { Lightbulb, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/lib/utils";

type TippBoxProps = {
  children: React.ReactNode;
  /** Lightbulb for a tip to act on (form), Info for something easy to miss (help pages). */
  icon?: LucideIcon;
  className?: string;
};

/** A highlighted box set apart from the text around it, so it isn't read past. */
export function TippBox({ children, icon: Icon = Lightbulb, className }: TippBoxProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-md border border-primary/40 bg-accent px-3 py-2 text-accent-foreground",
        className,
      )}
    >
      <Icon aria-hidden className="mt-1 size-4 shrink-0 text-primary" />
      {/* Paragraphs inside (MDX) keep their gap but lose the outer margins. */}
      <div className="flex flex-col gap-2 [&>p]:my-0">{children}</div>
    </div>
  );
}
