import { useState } from "react";
import { X } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import { normalizeHex } from "@/features/palette/engine/color";
import { usePalette } from "@/features/palette/store/palette-provider";
import type { PaletteColor } from "@/features/palette/types";

/** Picker and HEX field for one slot. Mounted while editing; `onClose` unmounts it. */
export function ColorEditor({
  color,
  onClose,
}: {
  color: PaletteColor;
  onClose: () => void;
}) {
  const setColor = usePalette((s) => s.setColor);
  const [draft, setDraft] = useState(color.hex);
  const valid = normalizeHex(draft);

  function apply() {
    if (!valid) return;
    setColor(color.id, valid);
    onClose();
  }

  return (
    <div className="color-editor" role="group" aria-label={`Edit ${color.hex}`}>
      <HexColorPicker
        color={valid ?? color.hex}
        onChange={(hex) => setDraft(hex.toUpperCase())}
        aria-label="Choose color"
      />
      <input
        className="color-hex-input"
        aria-label="Custom HEX color"
        autoFocus
        value={draft}
        maxLength={7}
        spellCheck={false}
        onChange={(event) => setDraft(event.target.value.toUpperCase())}
        onKeyDown={(event) => {
          // Prevent the default so the key cannot also activate the button
          // that receives focus once the editor closes.
          if (event.key === "Enter") {
            event.preventDefault();
            apply();
          }
          if (event.key === "Escape") {
            event.preventDefault();
            onClose();
          }
        }}
      />
      <button
        type="button"
        aria-label="Apply color"
        title="Apply color"
        disabled={!valid}
        onClick={apply}
      >
        <span aria-hidden="true">✓</span>
      </button>
      <button
        type="button"
        aria-label="Cancel color edit"
        title="Cancel"
        onClick={onClose}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
