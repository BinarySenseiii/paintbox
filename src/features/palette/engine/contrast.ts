import { wcagContrast } from "culori";
import { isHex } from "@/features/palette/engine/color";

const inks = ["#191B1E", "#FFFFFF"] as const;

export function contrast(a: string, b: string) {
  if (!isHex(a) || !isHex(b))
    throw new RangeError("Expected six-digit HEX colors.");
  return wcagContrast(a, b);
}

/** The first ink that reaches WCAG AA (4.5:1) on the background, else black. */
export function foreground(background: string) {
  for (const ink of inks) {
    if (contrast(background, ink) >= 4.5) return ink;
  }
  return "#000000";
}
