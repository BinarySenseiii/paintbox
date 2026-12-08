import type { PaletteMode } from "@/features/palette/types";
import { paletteModes } from "@/features/palette/engine/harmony";
import { usePalette } from "@/features/palette/store/palette-provider";
import { HarmonyIcon } from "@/features/palette/components/harmony-icon";

const labels: Record<PaletteMode, string> = {
  random: "Random",
  monochrome: "Monochrome",
  analogous: "Analogous",
  complementary: "Complementary",
  triadic: "Triadic",
};

const descriptions: Record<PaletteMode, string> = {
  random: "An unexpected mix of colours",
  monochrome: "One hue, five distinct shades",
  analogous: "Calm colours that sit side by side",
  complementary: "Opposite hues in balance",
  triadic: "Three hues, evenly spaced",
};

export function PaletteModes() {
  const mode = usePalette((s) => s.mode);
  const setMode = usePalette((s) => s.setMode);
  return (
    <>
      <div role="group" aria-label="Color harmony" className="modes">
        {paletteModes.map((value) => (
          <button
            type="button"
            className="mode"
            key={value}
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
          >
            <HarmonyIcon mode={value} />
            {labels[value]}
          </button>
        ))}
      </div>
      <p className="mode-description">{descriptions[mode]}</p>
    </>
  );
}
