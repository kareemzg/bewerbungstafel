/**
 * AI assistants offered as links. Each URL opens a blank chat; the prompt never goes into the
 * URL (decision 5), it travels through the clipboard.
 */
export const ASSISTANTS = [
  { name: "ChatGPT", url: "https://chatgpt.com/" },
  { name: "Claude", url: "https://claude.ai/new" },
  { name: "Gemini", url: "https://gemini.google.com/app" },
  { name: "Le Chat", url: "https://chat.mistral.ai/chat" },
  { name: "Copilot", url: "https://copilot.microsoft.com/" },
] as const;

export type Assistant = (typeof ASSISTANTS)[number];
