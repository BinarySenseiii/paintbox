import { converter } from "culori";
import type { PaletteColor } from "@/features/palette/types";

export const hexPattern = /^#[\dA-F]{6}$/;
const convert = converter("oklch");
export function toOklch(hex: string) {
  const color = convert(hex);
  if (!color) throw new RangeError("Could not read this color.");
  return color;
}
export const slotIds = [
  "color-1",
  "color-2",
  "color-3",
  "color-4",
  "color-5",
] as const;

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

export function validColors(colors: PaletteColor[]): boolean {
  return (
    Array.isArray(colors) &&
    colors.length === 5 &&
    colors.every(
      (color, index) =>
        color?.id === slotIds[index] &&
        hexPattern.test(color.hex) &&
        typeof color.locked === "boolean",
    )
  );
}

export function randomSource(seed?: number) {
  if (seed === undefined) return Math.random;
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
