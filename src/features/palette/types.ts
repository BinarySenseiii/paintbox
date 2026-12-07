export const modes = [
  "random",
  "monochrome",
  "analogous",
  "complementary",
  "triadic",
] as const;
export type PaletteMode = (typeof modes)[number];
export type AppView = "palette" | "preview";
export type PreviewTheme = "light" | "dark";
export interface PaletteColor {
  id: string;
  hex: string;
  locked: boolean;
}
export interface PaletteSnapshot {
  colors: PaletteColor[];
}
export interface GeneratePaletteOptions {
  mode: PaletteMode;
  currentColors: PaletteColor[];
  seed?: number;
}
export interface PaletteExport {
  colors: string[];
  mode: PaletteMode;
  version: number;
}
