import type { PaletteColor, PreviewTheme } from "@/features/palette/types";
import { foreground } from "@/features/palette/engine/contrast";
import { toOklch } from "@/features/palette/engine/color-utils";
import { mappedHex } from "@/features/palette/engine/gamut";
export function previewTokens(colors: PaletteColor[], theme: PreviewTheme) {
  const tokens: Record<string, string> = {};
  colors.forEach(({ hex }, index) => {
    const { l, c, h } = toOklch(hex);
    const darkLightness =
      index < 2 ? 0.14 + index * 0.09 + l * 0.06 : 0.53 + l * 0.24;
    const role =
      theme === "dark" ? mappedHex(darkLightness, c * 0.8, h ?? 0) : hex;
    tokens["--palette-" + (index + 1)] = hex;
    tokens["--role-" + (index + 1)] = role;
    tokens["--on-" + (index + 1)] = foreground(role);
  });
  return tokens;
}
