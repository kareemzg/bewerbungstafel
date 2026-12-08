import { messages } from "@/shared/i18n";
import { readUebernahme, type Uebernahme } from "@/features/stellenanzeige";
import { toFormPrefill, type FormValues } from "./form-values";

const m = messages.stellenanzeige.hinweis;

function hinweis(u: Uebernahme): string {
  const status = u.status === "gefunden" ? m.gefunden(u.felder.map((f) => messages.fields[f]).join(", ")) : m[u.status];
  return [status, u.stack.length > 0 && m.stack].filter(Boolean).join(" ");
}

/** Re-dragging only helps on pages with job data; without it there is no text to suggest from either. */
const tipp = (u: Uebernahme) => (u.veraltet && u.status === "gefunden" ? m.veraltet : null);

export type FormUebernahme = {
  hinweis: string;
  /** Shown apart and highlighted, since it asks the user to do something outside the form. */
  tipp: string | null;
  prefill: Partial<FormValues>;
  /** Offered under Stack, never pre-filled: the user picks what fits. */
  stackVorschlaege: string[];
};

/** A job ad handed over in `#uebernehmen/<daten>`: what to tell the user, pre-fill and suggest. */
export function formUebernahme(daten: string): FormUebernahme {
  const u = readUebernahme(daten);
  return { hinweis: hinweis(u), tipp: tipp(u), prefill: toFormPrefill(u.vorlage), stackVorschlaege: u.stack };
}
