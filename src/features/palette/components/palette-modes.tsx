import { Circle } from "lucide-react";
import type { PaletteMode } from "@/features/palette/types";
import { paletteModes } from "@/features/palette/engine/harmony";
import { usePalette } from "@/features/palette/store/palette-provider";

const descriptions: Record<PaletteMode, string> = {
  random: "An unexpected mix of colours",
  monochrome: "One hue, five distinct shades",
  analogous: "Calm colours that sit side by side",
  complementary: "Opposite hues in balance",
  triadic: "Three hues, evenly spaced",
};
const marks: Record<PaletteMode, number[][]> = {
  random: [
    [18, 69],
    [42, 27],
    [81, 54],
    [53, 83],
    [72, 9],
  ],
  monochrome: [
    [50, 9],
    [50, 30],
    [50, 50],
    [50, 70],
    [50, 91],
  ],
  analogous: [
    [15, 30],
    [29, 17],
    [46, 10],
    [64, 12],
    [79, 22],
  ],
  complementary: [
    [28, 16],
    [43, 10],
    [61, 11],
    [42, 90],
    [60, 89],
  ],
  triadic: [
    [16, 72],
    [35, 13],
    [54, 10],
    [85, 62],
    [77, 77],
  ],
};
const inks = ["#548755", "#2297AB", "#5358A3", "#BF8953", "#B25078"];
function HarmonyIcon({ mode }: { mode: PaletteMode }) {
  return (
    <span className={"harmony-icon " + mode} aria-hidden="true">
      <Circle size={34} strokeWidth={1.2} />
      {marks[mode].map(([left, top], i) => (
        <i
          key={i}
          style={{
            left: left + "%",
            top: top + "%",
            background:
              mode === "monochrome"
                ? ["#A6BED8", "#7698C5", "#627CAC", "#496699", "#263E72"][i]
                : inks[i],
          }}
        />
      ))}
    </span>
  );
}
export function PaletteModes() {
  const mode = usePalette((s) => s.mode),
    select = usePalette((s) => s.setMode);
  return (
    <>
      <div role="group" aria-label="Color harmony" className="modes">
        {paletteModes.map((value) => (
          <button
            className="mode"
            key={value}
            aria-pressed={mode === value}
            onClick={() => select(value)}
          >
            <HarmonyIcon mode={value} />
            {value[0].toUpperCase() + value.slice(1)}
          </button>
        ))}
      </div>
      <p className="mode-description">{descriptions[mode]}</p>
    </>
  );
}
