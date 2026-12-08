import { cn } from "@/shared/lib/utils";

/** The `h1` of a full page outside the board (onboarding, help); takes a ref and focus props. */
export function Seitentitel({ className, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      className={cn("font-heading text-3xl leading-tight font-semibold text-balance sm:text-4xl", className)}
      {...props}
    />
  );
}
