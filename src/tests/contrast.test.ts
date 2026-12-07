import { expect, it } from "vitest";
import { contrast, foreground } from "@/features/palette/engine/contrast";
import { mappedHex } from "@/features/palette/engine/gamut";
it("computes WCAG contrast and rejects invalid input", () => {
  expect(contrast("#FFFFFF", "#000000")).toBeCloseTo(21);
  expect(contrast("#888888", "#888888")).toBe(1);
  expect(() => contrast("oops", "#FFFFFF")).toThrow();
});
it("chooses readable text across the lightness range", () => {
  for (let n = 0; n <= 100; n++) {
    const hex = mappedHex(n / 100, 0.15, n * 7);
    expect(contrast(hex, foreground(hex))).toBeGreaterThanOrEqual(4.5);
  }
});
