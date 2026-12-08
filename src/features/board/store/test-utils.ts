// Test-only helpers for the board UI store. Never import from app code.
import { useUi } from "./ui";

/** Back to a fresh session: no filter, nothing selected, list view. */
export function resetUiStore(): void {
  useUi.setState({ filter: new Set(), selectedId: null, ansicht: "liste" });
}
