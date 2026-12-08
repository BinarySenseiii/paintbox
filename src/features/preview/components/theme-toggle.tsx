import { Sun, Moon } from "lucide-react";
import { usePalette } from "@/features/palette/store/palette-provider";
export function ThemeToggle() {
  const dark = usePalette((s) => s.previewTheme === "dark");
  const toggle = usePalette((s) => s.togglePreviewTheme);
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-pressed={dark}
      onClick={toggle}
    >
      <Icon size={16} />
      Dark preview
    </button>
  );
}
