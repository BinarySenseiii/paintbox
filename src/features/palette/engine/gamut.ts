import { clampChroma, formatHex } from "culori";
import { hexPattern } from "@/features/palette/engine/color-utils";

export function mappedHex(l: number, c: number, h: number): string {
  if (![l, c, h].every(Number.isFinite))
    throw new RangeError("Invalid color coordinates.");

  const color = clampChroma(
    { mode: "oklch", l: Math.max(0, Math.min(l, 1)), c: Math.max(c, 0), h },
    "oklch",
    "rgb",
  );

  const hex = formatHex(color)?.toUpperCase();
  if (!hex || !hexPattern.test(hex))
    throw new RangeError("Could not convert this color.");
  return hex;
}
