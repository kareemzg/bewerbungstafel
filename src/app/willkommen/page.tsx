import type { Metadata } from "next";
import { messages } from "@/shared/i18n";
import { Onboarding } from "@/features/onboarding";

export const metadata: Metadata = {
  title: `${messages.onboarding.seitentitel} – ${messages.app.name}`,
};

export default function Page() {
  return <Onboarding />;
}
