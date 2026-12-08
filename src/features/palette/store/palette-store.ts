import { createStore } from "zustand/vanilla";
import { defaultColors, validColors } from "@/features/palette/engine/color-utils";
import { generatePalette } from "@/features/palette/engine/generate-palette";
import type {
  AppView,
  PaletteColor,
  PaletteMode,
  PaletteSnapshot,
  PreviewTheme,
} from "@/features/palette/types";

export interface InitialPalette {
  colors: PaletteColor[];
  mode: PaletteMode;
}
interface Feedback {
  text: string;
  sequence: number;
}
export interface PaletteState extends InitialPalette {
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
  restore: (palette: InitialPalette) => void;
}
export function initialPalette(): InitialPalette {
  return { colors: defaultColors(), mode: "analogous" };
}
const feedback = (state: PaletteState, text: string) => ({
  text,
  sequence: state.feedback.sequence + 1,
});
const remember = (history: PaletteSnapshot[], colors: PaletteColor[]) => [
  ...history.slice(-49),
  { colors },
];

export function createPaletteStore(initial = initialPalette()) {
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
          return {
            colors,
            past: remember(s.past, s.colors),
            future: [],
            feedback: feedback(s, "New palette generated"),
          };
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
        return {
          colors,
          past: remember(s.past, s.colors),
          future: [],
          feedback: feedback(
            s,
            target.hex + (target.locked ? " unlocked" : " locked"),
          ),
        };
      }),
    setColor: (id, hex) =>
      set((s) => {
        const target = s.colors.find((color) => color.id === id);
        if (!target || !/^#[\dA-F]{6}$/.test(hex) || target.hex === hex) return s;
        return {
          colors: s.colors.map((color) => color.id === id ? { ...color, hex } : color),
          past: remember(s.past, s.colors),
          future: [],
          feedback: feedback(s, `${hex} applied`),
        };
      }),
    undo: () =>
      set((s) => {
        const last = s.past.at(-1);
        return last
          ? {
              colors: last.colors,
              past: s.past.slice(0, -1),
              future: remember(s.future, s.colors),
              feedback: feedback(s, "Undone"),
            }
          : s;
      }),
    redo: () =>
      set((s) => {
        const next = s.future.at(-1);
        return next
          ? {
              colors: next.colors,
              future: s.future.slice(0, -1),
              past: remember(s.past, s.colors),
              feedback: feedback(s, "Redone"),
            }
          : s;
      }),
    setMode: (mode) => set({ mode }),
    setView: (view) => set({ view }),
    togglePreviewTheme: () =>
      set((s) => ({
        previewTheme: s.previewTheme === "light" ? "dark" : "light",
      })),
    restore: (palette) =>
      set({
        ...(validColors(palette.colors) ? palette : initialPalette()),
        past: [],
        future: [],
      }),
  }));
}
