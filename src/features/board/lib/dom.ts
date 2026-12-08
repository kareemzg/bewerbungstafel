/** Element ids shared between the board's components (aria-controls, skip link, focus targets). */
export const DETAIL_ID = "bewerbung-detail";
export const RESULTS_ID = "board-results";

/**
 * Return focus to a card after its detail closes. When the card is gone (deleted, filtered
 * out) or no id is known, focus the result count instead so keyboard users aren't dropped.
 */
export function focusCard(id: string | null): void {
  const card = id ? document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(id)}"]`) : null;
  (card ?? document.getElementById(RESULTS_ID))?.focus();
}
