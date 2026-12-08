import { render, screen, waitFor } from "@testing-library/react";
import { Toaster } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRepo } from "@/shared/data";
import { makeBewerbung } from "@/shared/data/test-utils";
import { EditForm } from "./edit-form";

afterEach(async () => {
  await getRepo().clear();
});

function renderEdit(id: string) {
  const props = { onDirtyChange: vi.fn(), onCancel: vi.fn(), onSaved: vi.fn() };
  const view = render(
    <>
      <EditForm id={id} {...props} />
      <Toaster />
    </>,
  );
  return { ...props, view };
}

describe("EditForm", () => {
  it("fills the form with the stored entry", async () => {
    await getRepo().bulkPut([makeBewerbung({ firma: "Acme", ort: "Köln" })]);
    renderEdit("Acme");
    expect(await screen.findByRole("textbox", { name: "Ort" })).toHaveValue("Köln");
  });

  it("closes once with a single notice when the entry is gone, even if the parent re-renders", async () => {
    const { onCancel, view } = renderEdit("weg");
    await waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
    view.rerender(
      <>
        {/* A fresh callback on every render, as the dialog passes it. */}
        <EditForm id="weg" onDirtyChange={vi.fn()} onCancel={() => onCancel()} onSaved={vi.fn()} />
        <Toaster />
      </>,
    );
    expect(await screen.findAllByText("Diese Bewerbung gibt es nicht mehr.")).toHaveLength(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
