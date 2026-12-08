import type { Bewerbung } from "@/shared/data/schema";
import { messages } from "@/shared/i18n";

/**
 * The fields that go into the prompt. Contact person, salary and the job link stay out:
 * the text is pasted into a third-party service.
 */
export type PromptInput = Pick<Bewerbung, "firma" | "rolle" | "status" | "stack" | "luecken" | "notiz">;

const list = (items: readonly string[]) => items.join(", ");
const numbered = (items: readonly string[]) => items.map((item, i) => `${i + 1}. ${item}`);

/** Builds the interview-prep prompt. Empty fields leave no trace (no heading, no blank line). */
export function buildPrompt(app: PromptInput): string {
  const p = messages.vorbereitung.prompt;
  const rolle = app.rolle.trim() || undefined;
  const notiz = app.notiz.trim();
  const hasLuecken = app.luecken.length > 0;

  const tasks = [
    p.tasks.fragen,
    hasLuecken ? p.tasks.luecken : null,
    p.tasks.rueckfragen(app.firma),
    p.tasks.probe,
  ].filter((task): task is string => task !== null);

  const context = [
    app.stack.length > 0 ? p.stack(list(app.stack)) : null,
    hasLuecken ? p.luecken(list(app.luecken)) : null,
  ].filter((line): line is string => line !== null);

  const blocks = [
    p.intro(app.firma, rolle),
    `${p.stand(messages.status[app.status])} ${p.focus[app.status]}`,
    context.length > 0 ? context.join("\n") : null,
    notiz ? `${p.notiz}\n${notiz}` : null,
    [p.bitte, ...numbered(tasks)].join("\n"),
    p.sprache,
  ];
  return blocks.filter((block): block is string => block !== null).join("\n\n");
}
