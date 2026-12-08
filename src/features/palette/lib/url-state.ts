import { z } from "zod";
import { modes } from "@/features/palette/types";
import { slotIds } from "@/features/palette/engine/color-utils";
import { initialPalette, type InitialPalette } from "@/features/palette/store/palette-store";

const fields = ["v", "c", "m", "l"] as const;
const schema = z.object({
  v: z.literal("1"),
  c: z.string().regex(/^[a-f\d]{6}(\.[a-f\d]{6}){4}$/i),
  m: z.enum(modes),
  l: z.string().regex(/^[01]{5}$/),
});
export function decodePalette(params: URLSearchParams) {
  const values = Object.fromEntries(
    fields.map((key) => [key, params.get(key)]),
  );
  const parsed = schema.safeParse(values);
  if (!parsed.success || fields.some((key) => params.getAll(key).length > 1)) {
    return {
      palette: initialPalette(),
      invalid: fields.some((key) => params.has(key)),
    };
  }
  const { c, m, l } = parsed.data;
  const palette: InitialPalette = {
    mode: m,
    colors: c.split(".").map((hex, i) => ({
      id: slotIds[i],
      hex: "#" + hex.toUpperCase(),
      locked: l[i] === "1",
    })),
  };
  return { palette, invalid: false };
}
export function paletteUrl(location: string, { colors, mode }: InitialPalette) {
  const url = new URL(location);
  url.searchParams.set("v", "1");
  url.searchParams.set("c", colors.map((c) => c.hex.slice(1)).join("."));
  url.searchParams.set("m", mode);
  url.searchParams.set("l", colors.map((c) => (c.locked ? "1" : "0")).join(""));
  return url.toString();
}
