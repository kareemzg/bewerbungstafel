import { useId, type ReactNode } from "react";

/** A titled group of fields; the heading gives screen-reader users a landmark to jump to. */
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4">
      <h3 id={id} className="text-sm font-semibold tracking-tight">
        {title}
      </h3>
      {children}
    </section>
  );
}

/** Two columns from `sm`, one on phones. */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}
