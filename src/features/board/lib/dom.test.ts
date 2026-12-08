import { afterEach, describe, expect, it } from "vitest";
import { focusCard, RESULTS_ID } from "./dom";

afterEach(() => {
  document.body.innerHTML = "";
});

function mountBoard() {
  document.body.innerHTML = `
    <button data-card-id="a">Card A</button>
    <p id="${RESULTS_ID}" tabindex="-1">8 Bewerbungen</p>`;
}

describe("focusCard", () => {
  it("focuses the card with the given id", () => {
    mountBoard();
    focusCard("a");
    expect(document.activeElement).toHaveTextContent("Card A");
  });

  it("falls back to the result count when the card is gone", () => {
    mountBoard();
    focusCard("deleted");
    expect(document.activeElement).toHaveAttribute("id", RESULTS_ID);
  });

  it("falls back to the result count when no id is known", () => {
    mountBoard();
    focusCard(null);
    expect(document.activeElement).toHaveAttribute("id", RESULTS_ID);
  });
});
