import { render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePrefs } from "@/shared/preferences/store";
import { StatusSelect } from "@/shared/status/status-select";
import { useNewShortcut } from "./use-new-shortcut";

afterEach(() => {
  usePrefs.setState({ newShortcut: false });
  window.history.replaceState(null, "", "/");
});

function setup() {
  const onNew = vi.fn();
  renderHook(() => useNewShortcut(onNew));
  return { onNew, user: userEvent.setup() };
}

describe("useNewShortcut", () => {
  it("listens only while switched on", async () => {
    const { onNew, user } = setup();
    await user.keyboard("n");
    expect(onNew).not.toHaveBeenCalled();

    usePrefs.setState({ newShortcut: true });
    await user.keyboard("n");
    expect(onNew).toHaveBeenCalledOnce();

    usePrefs.setState({ newShortcut: false });
    await user.keyboard("n");
    expect(onNew).toHaveBeenCalledOnce();
  });

  it("leaves N to a focused status select on the board (typeahead: Noch nicht beworben)", async () => {
    usePrefs.setState({ newShortcut: true });
    const { onNew, user } = setup();
    render(<StatusSelect value="abgeschickt" onChange={vi.fn()} />);
    screen.getByRole("combobox", { name: "Status" }).focus();
    await user.keyboard("n");
    expect(onNew).not.toHaveBeenCalled();
  });

  it("does nothing while an overlay is open", async () => {
    usePrefs.setState({ newShortcut: true });
    const { onNew, user } = setup();
    window.history.replaceState(null, "", "#einstellungen");
    await user.keyboard("n");
    expect(onNew).not.toHaveBeenCalled();
  });
});
