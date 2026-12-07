import { Sun, Moon } from "lucide-react";
import { usePalette } from "@/features/palette/store/PaletteProvider";
export function ThemeToggle() {
  const dark = usePalette(s => s.previewTheme === "dark"), toggle = usePalette(s => s.togglePreviewTheme);
  const Icon = dark ? Sun : Moon;
  return <button className="theme-toggle" aria-label="Dark preview" aria-pressed={dark} onClick={toggle}><Icon size={16}/>{dark ? "Light preview" : "Dark preview"}</button>;
}
