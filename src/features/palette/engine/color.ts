import { converter } from "culori";

const hexPattern = /^#[\dA-F]{6}$/i;
const toOklchColor = converter("oklch");

/** True for a six-digit `#RRGGBB` color in either case. */
export function isHex(value: string): boolean {
  return hexPattern.test(value);
}

/** True only for the canonical form stored in a palette: uppercase `#RRGGBB`. */
export function isCanonicalHex(value: string): boolean {
  return isHex(value) && value === value.toUpperCase();
}

/** Canonical uppercase `#RRGGBB`, or `null` when the value is not a six-digit HEX color. */
export function normalizeHex(value: string): string | null {
  return isHex(value) ? value.toUpperCase() : null;
}

export function toOklch(hex: string) {
  const color = toOklchColor(hex);
  if (!color) throw new RangeError("Could not read this color.");
  return color;
}
