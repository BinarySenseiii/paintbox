import * as z from "zod/mini";
import type { Palette } from "@/features/palette/types";
import { paletteModes } from "@/features/palette/engine/harmony";
import {
  initialPalette,
  slotIds,
} from "@/features/palette/engine/palette-slots";

/** Query parameters a palette link owns. Any other parameter is left untouched. */
export const paletteParams = ["v", "c", "m", "l"] as const;
export type PaletteParam = (typeof paletteParams)[number];
export type EncodedPalette = Record<PaletteParam, string>;

const schema = z.object({
  v: z.literal("1"),
  c: z.string().check(z.regex(/^[a-f\d]{6}(\.[a-f\d]{6}){4}$/i)),
  m: z.enum(paletteModes),
  l: z.string().check(z.regex(/^[01]{5}$/)),
});

/**
 * Reads a palette from link parameters. Missing, malformed or duplicated
 * parameters fall back to the initial palette; `invalid` is true only when the
 * link tried to carry a palette and failed.
 */
export function decodePalette(params: URLSearchParams): {
  palette: Palette;
  invalid: boolean;
} {
  const values = Object.fromEntries(
    paletteParams.map((key) => [key, params.get(key)]),
  );
  const parsed = schema.safeParse(values);
  if (
    !parsed.success ||
    paletteParams.some((key) => params.getAll(key).length > 1)
  ) {
    return {
      palette: initialPalette(),
      invalid: paletteParams.some((key) => params.has(key)),
    };
  }
  const { c, m, l } = parsed.data;
  return {
    palette: {
      mode: m,
      colors: c.split(".").map((hex, i) => ({
        id: slotIds[i],
        hex: "#" + hex.toUpperCase(),
        locked: l[i] === "1",
      })),
    },
    invalid: false,
  };
}

/** The canonical link parameters for a palette (`decodePalette` inverts this). */
export function encodePalette({ colors, mode }: Palette): EncodedPalette {
  return {
    v: "1",
    c: colors.map((color) => color.hex.slice(1)).join("."),
    m: mode,
    l: colors.map((color) => (color.locked ? "1" : "0")).join(""),
  };
}

/** `location` with its palette parameters replaced by the palette's canonical encoding. */
export function paletteUrl(location: string, palette: Palette): string {
  const url = new URL(location);
  for (const [key, value] of Object.entries(encodePalette(palette)))
    url.searchParams.set(key, value);
  return url.toString();
}
