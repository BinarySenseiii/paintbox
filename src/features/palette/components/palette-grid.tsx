import { usePalette } from "@/features/palette/store/palette-provider";
import { ColorSwatch } from "@/features/palette/components/color-swatch";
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
