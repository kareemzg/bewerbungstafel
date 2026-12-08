import type { Metadata } from "next";
import { messages } from "@/shared/i18n";
import { HilfeLayout, HilfeUebersicht } from "@/features/hilfe";

export const metadata: Metadata = {
  title: `${messages.hilfe.titel} – ${messages.app.name}`,
};

export default function Page() {
  return (
    <HilfeLayout>
      <HilfeUebersicht />
    </HilfeLayout>
  );
}
