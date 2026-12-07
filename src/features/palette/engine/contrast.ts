import { wcagContrast } from "culori";
import { hexPattern } from "./colorUtils";
export function contrast(a: string, b: string) {
  if (![a, b].every((hex) => hexPattern.test(hex.toUpperCase())))
    throw new RangeError("Expected six-digit HEX colors.");
  return wcagContrast(a, b);
}
export function foreground(background: string) {
  for (const ink of ["#191B1E", "#FFFFFF"]) {
    if (contrast(background, ink) >= 4.5) return ink;
  }
  return "#000000";
}
