import type { PaletteColor, PaletteMode } from "@/features/palette/types";
import { toOklch } from "@/features/palette/engine/color";

export const paletteModes = [
  "random",
  "monochrome",
  "analogous",
  "complementary",
  "triadic",
] as const;

/** Hue offset of each slot from the shared anchor, per fixed harmony. */
const families: Record<Exclude<PaletteMode, "random">, number[]> = {
  monochrome: [0, 0, 0, 0, 0],
  analogous: [-30, -15, 0, 15, 30],
  complementary: [0, 180, 0, 180, 0],
  triadic: [0, 120, 240, 0, 120],
};

export function hueOffsets(mode: PaletteMode, random: () => number) {
  return mode === "random"
    ? [0, 44, 138, 195, 286].map((h) => h + (random() - 0.5) * 50)
    : families[mode];
}

// Each locked hue votes for an anchor after subtracting its slot's harmony offset.
// Chroma weights the circular mean, so greys and the 0/360 seam are handled naturally.
export function fitAnchor(
  colors: PaletteColor[],
  offsets: number[],
  random: () => number,
) {
  let x = 0,
    y = 0;
  let strongest = 0,
    fallback = random() * 360;
  colors.forEach((color, index) => {
    if (!color.locked) return;
    const { c, h } = toOklch(color.hex);
    if (c < 0.025 || h === undefined) return;
    const candidate = h - offsets[index];
    const radians = (candidate * Math.PI) / 180;
    x += c * Math.cos(radians);
    y += c * Math.sin(radians);
    if (c > strongest) {
      strongest = c;
      fallback = candidate;
    }
  });
  return Math.hypot(x, y) < 0.00001
    ? fallback
    : (Math.atan2(y, x) * 180) / Math.PI;
}
