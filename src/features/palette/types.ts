import type { paletteModes } from "@/features/palette/engine/harmony";

export type PaletteMode = (typeof paletteModes)[number];
export type AppView = "palette" | "preview";
export type PreviewTheme = "light" | "dark";

export interface PaletteColor {
  id: string;
  hex: string;
  locked: boolean;
}

/** Five slot colors plus the harmony mode: everything a share link carries. */
export interface Palette {
  colors: PaletteColor[];
  mode: PaletteMode;
}

export interface PaletteSnapshot {
  colors: PaletteColor[];
}

export interface GeneratePaletteOptions {
  mode: PaletteMode;
  currentColors: PaletteColor[];
  seed?: number;
}
