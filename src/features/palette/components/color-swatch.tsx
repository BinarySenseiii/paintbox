import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Copy, Pencil, X } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import { useState } from "react";
import { foreground } from "@/features/palette/engine/contrast";
import type { PaletteColor } from "@/features/palette/types";
import { useCopy } from "@/components/feedback/copy-provider";
import { LockButton } from "@/features/palette/components/lock-button";
import { usePalette } from "@/features/palette/store/palette-provider";
export function ColorSwatch({ color }: { color: PaletteColor }) {
  const copy = useCopy();
  const setColor = usePalette((s) => s.setColor);
  const reduceMotion = useReducedMotion();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(color.hex);
  const style = {
    "--swatch": color.hex,
    "--ink": foreground(color.hex),
  } as CSSProperties;
  return (
    <motion.li
      className="swatch"
      style={style}
      data-color-id={color.id}
      data-hex={color.hex}
      initial={false}
      animate={{ backgroundColor: color.hex }}
      transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="swatch-actions">
        <LockButton color={color} />
        <button
          type="button"
          className="edit-color-button"
          aria-label={`Edit ${color.hex}`}
          onClick={() => { setDraft(color.hex); setEditing(true); }}
        ><Pencil size={17} aria-hidden="true" /></button>
      </div>
      <button
        className="hex-button"
        onClick={() => void copy(color.hex, color.hex + " copied")}
        aria-label={"Copy " + color.hex}
      >
        {color.hex}
        <Copy size={16} aria-hidden="true" />
      </button>
      {editing && (
        <div className="color-editor" role="group" aria-label={`Edit ${color.hex}`}>
          <HexColorPicker color={/^#[\dA-F]{6}$/i.test(draft) ? draft : color.hex} onChange={(hex) => setDraft(hex.toUpperCase())} aria-label="Choose color" />
          <input className="color-hex-input" aria-label="Custom HEX color" value={draft} maxLength={7} spellCheck={false} onChange={(event) => setDraft(event.target.value.toUpperCase())} onKeyDown={(event) => { if (event.key === "Enter" && /^#[\dA-F]{6}$/i.test(draft)) { setColor(color.id, draft.toUpperCase()); setEditing(false); } if (event.key === "Escape") setEditing(false); }} />
          <button type="button" aria-label="Apply color" title="Apply color" disabled={!/^#[\dA-F]{6}$/i.test(draft)} onClick={() => { setColor(color.id, draft.toUpperCase()); setEditing(false); }}><span aria-hidden="true">✓</span></button>
          <button type="button" aria-label="Cancel color edit" title="Cancel" onClick={() => setEditing(false)}><X size={16} aria-hidden="true" /></button>
        </div>
      )}
    </motion.li>
  );
}
