import { usePalette } from "@/features/palette/store/PaletteProvider";
import { ColorSwatch } from "./ColorSwatch";
export function PaletteGrid() {
  const colors = usePalette((s) => s.colors);
  return (
    <ul className="palette-grid" aria-label="Palette colors">
      {colors.map((color) => (
        <ColorSwatch key={color.id} color={color} />
      ))}
    </ul>
  );
}
