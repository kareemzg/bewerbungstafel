/** A titled block inside a dialog or panel body: small uppercase heading, optional hint, content. */
export function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-sans text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h3>
      {hint && <p className="-mt-1 text-xs text-muted-foreground">{hint}</p>}
      {children}
    </section>
  );
}
