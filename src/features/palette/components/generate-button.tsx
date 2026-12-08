import { RefreshCw } from "lucide-react";
import { usePalette } from "@/features/palette/store/palette-provider";
export function GenerateButton() {
  const generate = usePalette((s) => s.generate);
  const disabled = usePalette((s) => s.colors.every((color) => color.locked));
  return (
    <div className="generate-wrap">
      <button
        type="button"
        className="generate"
        disabled={disabled}
        onClick={generate}
        aria-describedby={disabled ? "locked-hint" : undefined}
      >
        <RefreshCw size={19} />
        Generate <kbd>Space</kbd>
      </button>
      {disabled && <small id="locked-hint">Unlock a color to generate.</small>}
    </div>
  );
}
