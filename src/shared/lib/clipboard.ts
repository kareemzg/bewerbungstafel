/**
 * Copies text to the clipboard; false when the browser refuses (no secure context, no
 * permission, no clipboard API). Call it straight from the click handler: some browsers only
 * allow the write during the user's gesture. The platform adapter can take this over later.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
