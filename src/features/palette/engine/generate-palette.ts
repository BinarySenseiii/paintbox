import type { GeneratePaletteOptions } from "@/features/palette/types";
import {
  defaultColors,
  validColors,
} from "@/features/palette/engine/palette-slots";
import { randomSource } from "@/features/palette/engine/random";
import { fitAnchor, hueOffsets } from "@/features/palette/engine/harmony";
import { mappedHex } from "@/features/palette/engine/gamut";

const lightness = [0.91, 0.77, 0.64, 0.5, 0.35];
const chroma = [0.068, 0.13, 0.19, 0.15, 0.1];

export function generatePalette({
  mode,
  currentColors,
  seed,
}: GeneratePaletteOptions) {
  const colors = validColors(currentColors) ? currentColors : defaultColors();
  if (colors.every((color) => color.locked)) return colors;
  const random = randomSource(seed);
  const offsets = hueOffsets(mode, random);
  const anchor = fitAnchor(colors, offsets, random);
  const used = new Set(
    colors.filter((color) => color.locked).map((color) => color.hex),
  );
  return colors.map((color, index) => {
    if (color.locked) return color;
    const l = lightness[index] + (random() - 0.5) * 0.075;
    const c = chroma[index] * (0.78 + random() * 0.43);
    const hue = anchor + offsets[index];
    let hex = mappedHex(l, c, hue);
    // Shift perceptual lightness if rounding collides with a locked or previous shade.
    for (let step = 1; used.has(hex) || hex === color.hex; step++) {
      hex = mappedHex(l + (l > 0.5 ? -1 : 1) * step * 0.006, c, hue);
    }
    used.add(hex);
    return { ...color, hex };
  });
}
