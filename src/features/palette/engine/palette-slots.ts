import type { Palette, PaletteColor } from "@/features/palette/types";
import { isCanonicalHex } from "@/features/palette/engine/color";

export const slotIds = [
  "color-1",
  "color-2",
  "color-3",
  "color-4",
  "color-5",
] as const;

/** The reference palette shown on first visit and restored from invalid links. */
export const referenceHex = [
  "#EEE8DF",
  "#D8A38C",
  "#B6363F",
  "#87294D",
  "#551B45",
] as const;

export function defaultColors(): PaletteColor[] {
  return slotIds.map((id, index) => ({
    id,
    hex: referenceHex[index],
    locked: false,
  }));
}

export function initialPalette(): Palette {
  return { colors: defaultColors(), mode: "analogous" };
}

/** True when the colors fill the five slots, in order, with canonical HEX values. */
export function validColors(colors: PaletteColor[]): boolean {
  return (
    Array.isArray(colors) &&
    colors.length === slotIds.length &&
    colors.every(
      (color, index) =>
        color?.id === slotIds[index] &&
        isCanonicalHex(color.hex) &&
        typeof color.locked === "boolean",
    )
  );
}

/** True when both palettes have the same mode and the same color and lock in every slot. */
export function samePalette(a: Palette, b: Palette): boolean {
  return (
    a.mode === b.mode &&
    a.colors.length === b.colors.length &&
    a.colors.every(
      (color, index) =>
        color.hex === b.colors[index].hex &&
        color.locked === b.colors[index].locked,
    )
  );
}
