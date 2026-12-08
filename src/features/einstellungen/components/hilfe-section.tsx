import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Section } from "@/shared/dialog/section";
import { messages } from "@/shared/i18n";
import { HILFE_PATH } from "@/features/hilfe";
import { ONBOARDING_PATH } from "@/features/onboarding";

const m = messages.einstellungen;

/** Ways to learn the app: the help pages and the onboarding walk-through again. */
export function HilfeSection() {
  return (
    <Section title={messages.hilfe.titel}>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href={HILFE_PATH}>{m.hilfeOeffnen}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={ONBOARDING_PATH}>{m.einfuehrung}</Link>
        </Button>
      </div>
    </Section>
  );
}
