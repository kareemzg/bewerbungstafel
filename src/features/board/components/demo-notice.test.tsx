import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toaster, toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getRepo } from "@/shared/data";
import { buildDemoData } from "@/shared/data/demo";
import { makeBewerbung } from "@/shared/data/test-utils";
import { RESULTS_ID } from "@/features/board/lib/dom";
import { useUi } from "@/features/board/store/ui";
import { resetUiStore } from "@/features/board/store/test-utils";
import { DemoNotice } from "./demo-notice";

const demo = buildDemoData(new Date("2026-11-30T12:00:00.000Z"));
const own = makeBewerbung({ firma: "Eigene GmbH" });
const demoIds = demo.map((d) => d.id);

beforeEach(async () => {
  resetUiStore();
  await getRepo().bulkPut([...demo, own]);
});

afterEach(async () => {
  // Sonner keeps toasts in module state; clear them so each test sees only its own.
  toast.dismiss();
  await getRepo().clear();
});

function renderNotice() {
  render(
    <>
      <p id={RESULTS_ID} tabIndex={-1} />
      <DemoNotice ids={demoIds} />
      <Toaster />
    </>,
  );
  return userEvent.setup();
}

describe("DemoNotice", () => {
  it("removes only the demo entries and closes an open demo entry", async () => {
    useUi.setState({ selectedId: demoIds[0] });
    const user = renderNotice();
    expect(screen.getByText("Du siehst Demo-Daten mit erfundenen Firmen.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Demo-Daten entfernen" }));

    expect(await screen.findByText(`${demo.length} Demo-Bewerbungen entfernt`)).toBeInTheDocument();
    expect(await getRepo().list()).toEqual([own]);
    expect(useUi.getState().selectedId).toBeNull();
    expect(document.activeElement).toHaveAttribute("id", RESULTS_ID);
  });

  it("keeps an open own entry open", async () => {
    useUi.setState({ selectedId: own.id });
    const user = renderNotice();
    await user.click(screen.getByRole("button", { name: "Demo-Daten entfernen" }));
    await screen.findByText(/Demo-Bewerbungen entfernt/);
    expect(useUi.getState().selectedId).toBe(own.id);
  });

  it("brings the demo entries back from the undo toast", async () => {
    const user = renderNotice();
    await user.click(screen.getByRole("button", { name: "Demo-Daten entfernen" }));
    await user.click(await screen.findByRole("button", { name: "Rückgängig" }));
    await expect.poll(async () => (await getRepo().list()).length).toBe(demo.length + 1);
  });
});
