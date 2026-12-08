import { expect, it } from "vitest";
import { initialPalette } from "@/features/palette/store/palette-store";
import { decodePalette, paletteUrl } from "@/features/palette/lib/url-state";
import { exportHex, exportCss } from "@/features/palette/lib/export-palette";
it("round-trips locks and mode while preserving unrelated URL parameters", () => {
  const palette = initialPalette();
  palette.mode = "triadic";
  palette.colors[2].locked = true;
  const url = new URL(
    paletteUrl("https://example.org/?lang=en#studio", palette),
  );
  expect(url.searchParams.get("l")).toBe("00100");
  expect(url.searchParams.get("lang")).toBe("en");
  expect(url.hash).toBe("#studio");
  expect(decodePalette(url.searchParams)).toEqual({ palette, invalid: false });
});
it.each([
  ["v", "2"],
  ["c", "ABC.DEF"],
  ["c", "FFFFFF.FFFFFF.FFFFFF.FFFFFF.<svg/>"],
  ["m", "unknown"],
  ["l", "1111"],
  ["l", "aaaaa"],
])("recovers from invalid %s %s", (key, value) => {
  const params = new URL(paletteUrl("https://example.org", initialPalette()))
    .searchParams;
  params.set(key, value);
  expect(decodePalette(params)).toEqual({
    palette: initialPalette(),
    invalid: true,
  });
});
it("normalizes lowercase values and rejects duplicated fields", () => {
  const params = new URL(paletteUrl("https://example.org", initialPalette()))
    .searchParams;
  params.set("c", params.get("c")!.toLowerCase());
  expect(decodePalette(params).palette).toEqual(initialPalette());
  params.append("v", "1");
  expect(decodePalette(params).invalid).toBe(true);
});
it("exports all five colors in the prescribed formats", () => {
  const { colors } = initialPalette();
  expect(exportHex(colors)).toBe(colors.map((c) => c.hex).join("\n"));
  expect(exportCss(colors)).toBe(
    ":root {\n" +
      colors.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join("\n") +
      "\n}",
  );
});
