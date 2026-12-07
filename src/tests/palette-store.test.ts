import { expect, it } from "vitest";
import { createPaletteStore } from "@/features/palette/store/paletteStore";
it("undoes and redoes generations and locks, then discards an abandoned branch", () => {
  const state = createPaletteStore().getState;
  const start = state().colors;
  state().generate();
  const generated = state().colors;
  state().toggleLock("color-3");
  const locked = state().colors;
  state().undo(); expect(state().colors).toEqual(generated);
  state().undo(); expect(state().colors).toEqual(start);
  state().redo(); state().redo(); expect(state().colors).toEqual(locked);
  state().undo(); state().generate(); expect(state().future).toHaveLength(0);
});
it("caps history at 50 snapshots", () => {
  const state = createPaletteStore().getState;
  for (let i = 0; i < 60; i++) state().generate();
  expect(state().past).toHaveLength(50);
  for (let i = 0; i < 60; i++) state().undo();
  expect(state().future).toHaveLength(50);
});
it("ignores non-palette changes and no-op actions for history", () => {
  const state = createPaletteStore().getState;
  state().setMode("triadic"); state().setView("preview"); state().togglePreviewTheme();
  state().toggleLock("invalid"); state().undo(); state().redo();
  expect(state().past).toHaveLength(0);
  state().colors.forEach(color => state().toggleLock(color.id));
  const before = state(); state().generate(); expect(state()).toBe(before);
});
