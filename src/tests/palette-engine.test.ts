import { describe, expect, it } from "vitest";
import { paletteModes } from "@/features/palette/engine/harmony";
import { isCanonicalHex, toOklch } from "@/features/palette/engine/color";
import {
  defaultColors,
  samePalette,
} from "@/features/palette/engine/palette-slots";
import { mappedHex } from "@/features/palette/engine/gamut";
import { generatePalette } from "@/features/palette/engine/generate-palette";

const wrap = (angle: number) => ((angle + 540) % 360) - 180;
describe.each(paletteModes)("%s generation", (mode) => {
  it("is deterministic and produces five unique canonical swatches", () => {
    const generate = (seed: number) =>
      generatePalette({ mode, seed, currentColors: defaultColors() });
    expect(generate(21)).toEqual(generate(21));
    expect(generate(21)).not.toEqual(generate(22));
    for (let seed = 0; seed < 100; seed++) {
      const colors = generate(seed);
      expect(colors).toHaveLength(5);
      expect(new Set(colors.map((color) => color.hex)).size).toBe(5);
      expect(colors.every((color) => isCanonicalHex(color.hex))).toBe(true);
      const hues = colors.map((color) => toOklch(color.hex).h ?? 0);
      const offsets = {
        random: [],
        monochrome: [0, 0, 0, 0, 0],
        analogous: [0, 15, 30, 45, 60],
        complementary: [0, 180, 0, 180, 0],
        triadic: [0, 120, 240, 0, 120],
      }[mode];
      offsets.forEach((offset, i) =>
        expect(Math.abs(wrap(hues[i] - hues[0] - offset))).toBeLessThan(5),
      );
    }
  });
  it("preserves every locked object and replaces unlocked HEX values", () => {
    for (let mask = 0; mask < 32; mask++) {
      const currentColors = defaultColors().map((c, i) => ({
        ...c,
        locked: !!(mask & (1 << i)),
      }));
      const result = generatePalette({ mode, currentColors, seed: 3 });
      currentColors.forEach((c, i) => {
        if (c.locked) expect(result[i]).toBe(c);
        else expect(result[i].hex).not.toBe(c.hex);
      });
    }
  });
});
it("uses a locked chromatic shade to anchor monochrome and ignores grey", () => {
  const colors = defaultColors();
  colors[1] = { ...colors[1], hex: "#888888", locked: true };
  colors[3].locked = true;
  const result = generatePalette({
    mode: "monochrome",
    currentColors: colors,
    seed: 1,
  });
  expect(
    Math.abs(wrap(toOklch(result[0].hex).h! - toOklch(colors[3].hex).h!)),
  ).toBeLessThan(3);
});
it("recovers incomplete input and maps extreme chroma into sRGB", () => {
  expect(generatePalette({ mode: "random", currentColors: [] })).toHaveLength(
    5,
  );
  expect(isCanonicalHex(mappedHex(0.65, 2, 130))).toBe(true);
  expect(() => mappedHex(NaN, 1, 2)).toThrow();
});
it("compares palettes by mode, colors and locks only", () => {
  const a = { colors: defaultColors(), mode: "analogous" as const };
  expect(samePalette(a, { ...a, colors: defaultColors() })).toBe(true);
  expect(samePalette(a, { ...a, mode: "triadic" })).toBe(false);
  const locked = defaultColors();
  locked[4].locked = true;
  expect(samePalette(a, { ...a, colors: locked })).toBe(false);
});
