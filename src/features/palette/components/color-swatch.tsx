import { memo, useMemo, useRef, useState, type CSSProperties } from "react";
import { Copy, Pencil } from "lucide-react";
import { useCopy } from "@/components/feedback/copy-provider";
import { ColorEditor } from "@/features/palette/components/color-editor";
import { LockButton } from "@/features/palette/components/lock-button";
import { foreground } from "@/features/palette/engine/contrast";
import type { PaletteColor } from "@/features/palette/types";

/** One palette slot. Background changes fade via CSS (`.swatch` transition). */
export const ColorSwatch = memo(function ColorSwatch({
  color,
}: {
  color: PaletteColor;
}) {
  const copy = useCopy();
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  function closeEditor() {
    setEditing(false);
    editButton.current?.focus();
  }
  const style = useMemo(
    () =>
      ({
        "--swatch": color.hex,
        "--ink": foreground(color.hex),
      }) as CSSProperties,
    [color.hex],
  );
  return (
    <li
      className="swatch"
      style={style}
      data-color-id={color.id}
      data-hex={color.hex}
    >
      <div className="swatch-actions">
        <LockButton color={color} />
        <button
          type="button"
          ref={editButton}
          className="edit-color-button"
          aria-label={`Edit ${color.hex}`}
          onClick={() => setEditing(true)}
        >
          <Pencil size={17} aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        className="hex-button"
        onClick={() => void copy(color.hex, color.hex + " copied")}
        aria-label={"Copy " + color.hex}
      >
        {color.hex}
        <Copy size={16} aria-hidden="true" />
      </button>
      {editing ? (
        <ColorEditor color={color} onClose={closeEditor} />
      ) : null}
    </li>
  );
});
