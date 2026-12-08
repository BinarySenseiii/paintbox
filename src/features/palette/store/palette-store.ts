import { createStore } from "zustand/vanilla";
import { normalizeHex } from "@/features/palette/engine/color";
import { generatePalette } from "@/features/palette/engine/generate-palette";
import {
  initialPalette,
  samePalette,
  validColors,
} from "@/features/palette/engine/palette-slots";
import type {
  AppView,
  Palette,
  PaletteColor,
  PaletteMode,
  PaletteSnapshot,
  PreviewTheme,
} from "@/features/palette/types";

/** Undo and redo each keep at most this many snapshots. */
const historyLimit = 50;

interface Feedback {
  text: string;
  sequence: number;
}

export interface PaletteState extends Palette {
  view: AppView;
  previewTheme: PreviewTheme;
  past: PaletteSnapshot[];
  future: PaletteSnapshot[];
  feedback: Feedback;
  notify: (text: string) => void;
  generate: () => void;
  toggleLock: (id: string) => void;
  setColor: (id: string, hex: string) => void;
  setMode: (mode: PaletteMode) => void;
  undo: () => void;
  redo: () => void;
  setView: (view: AppView) => void;
  togglePreviewTheme: () => void;
  /** Replace the palette (e.g. from a link) and start a fresh history. No-op when unchanged. */
  restore: (palette: Palette) => void;
}

export type PaletteStore = ReturnType<typeof createPaletteStore>;

const feedback = (state: PaletteState, text: string): Feedback => ({
  text,
  sequence: state.feedback.sequence + 1,
});

const remember = (history: PaletteSnapshot[], colors: PaletteColor[]) => [
  ...history.slice(-(historyLimit - 1)),
  { colors },
];

/** A new palette edit: snapshot the current colors, drop the redo branch, announce it. */
const commit = (
  state: PaletteState,
  colors: PaletteColor[],
  message: string,
): Partial<PaletteState> => ({
  colors,
  past: remember(state.past, state.colors),
  future: [],
  feedback: feedback(state, message),
});

export function createPaletteStore(initial: Palette = initialPalette()) {
  return createStore<PaletteState>()((set) => ({
    ...initial,
    view: "palette",
    previewTheme: "light",
    past: [],
    future: [],
    feedback: { text: "", sequence: 0 },
    notify: (text) => set((s) => ({ feedback: feedback(s, text) })),
    generate: () =>
      set((s) => {
        if (s.colors.every((color) => color.locked)) return s;
        try {
          const colors = generatePalette({
            mode: s.mode,
            currentColors: s.colors,
          });
          return commit(s, colors, "New palette generated");
        } catch {
          return {
            feedback: feedback(
              s,
              "Could not generate these colors. Try generating again.",
            ),
          };
        }
      }),
    toggleLock: (id) =>
      set((s) => {
        const target = s.colors.find((color) => color.id === id);
        if (!target) return s;
        const colors = s.colors.map((color) =>
          color.id === id ? { ...color, locked: !color.locked } : color,
        );
        return commit(
          s,
          colors,
          target.hex + (target.locked ? " unlocked" : " locked"),
        );
      }),
    setColor: (id, value) =>
      set((s) => {
        const hex = normalizeHex(value);
        const target = s.colors.find((color) => color.id === id);
        if (!hex || !target || target.hex === hex) return s;
        const colors = s.colors.map((color) =>
          color.id === id ? { ...color, hex } : color,
        );
        return commit(s, colors, `${hex} applied`);
      }),
    undo: () =>
      set((s) => {
        const last = s.past.at(-1);
        if (!last) return s;
        return {
          colors: last.colors,
          past: s.past.slice(0, -1),
          future: remember(s.future, s.colors),
          feedback: feedback(s, "Undone"),
        };
      }),
    redo: () =>
      set((s) => {
        const next = s.future.at(-1);
        if (!next) return s;
        return {
          colors: next.colors,
          future: s.future.slice(0, -1),
          past: remember(s.past, s.colors),
          feedback: feedback(s, "Redone"),
        };
      }),
    setMode: (mode) => set({ mode }),
    setView: (view) => set({ view }),
    togglePreviewTheme: () =>
      set((s) => ({
        previewTheme: s.previewTheme === "light" ? "dark" : "light",
      })),
    restore: (palette) =>
      set((s) => {
        const next = validColors(palette.colors) ? palette : initialPalette();
        if (samePalette(s, next)) return s;
        return { ...next, past: [], future: [] };
      }),
  }));
}
