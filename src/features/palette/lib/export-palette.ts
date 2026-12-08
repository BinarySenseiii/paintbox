import type { PaletteColor } from "@/features/palette/types";
export function exportHex(colors: PaletteColor[]) {
  return colors.map((color) => color.hex).join("\n");
}
export function exportCss(colors: PaletteColor[]) {
  const rows = colors.map((color) => `  --${color.id}: ${color.hex};`);
  return [":root {", ...rows, "}"].join("\n");
}
