import { Circle } from "lucide-react";
import type { PaletteMode } from "@/features/palette/types";

/** Dot positions (left %, top %) on the harmony wheel for each mode. */
const marks: Record<PaletteMode, [number, number][]> = {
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
const monochromeInks = ["#A6BED8", "#7698C5", "#627CAC", "#496699", "#263E72"];

/** Decorative wheel showing where a harmony places its five hues. */
export function HarmonyIcon({ mode }: { mode: PaletteMode }) {
  const dots = mode === "monochrome" ? monochromeInks : inks;
  return (
    <span className={"harmony-icon " + mode} aria-hidden="true">
      <Circle size={34} strokeWidth={1.2} />
      {marks[mode].map(([left, top], i) => (
        <i
          key={i}
          style={{ left: left + "%", top: top + "%", background: dots[i] }}
        />
      ))}
    </span>
  );
}
