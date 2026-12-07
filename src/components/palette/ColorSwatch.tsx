import type { CSSProperties } from "react";
import { Copy } from "lucide-react";
import { foreground } from "@/features/palette/engine/contrast";
import type { PaletteColor } from "@/features/palette/types";
import { useCopy } from "../shared/CopyProvider";
import { LockButton } from "./LockButton";
export function ColorSwatch({ color }: { color: PaletteColor }) {
  const copy = useCopy();
  const style = {
    "--swatch": color.hex,
    "--ink": foreground(color.hex),
  } as CSSProperties;
  return (
    <li
      className="swatch"
      style={style}
      data-color-id={color.id}
      data-hex={color.hex}
    >
      <LockButton color={color} />
      <button
        className="hex-button"
        onClick={() => void copy(color.hex, color.hex + " copied")}
        aria-label={"Copy " + color.hex}
      >
        {color.hex}
        <Copy size={16} aria-hidden="true" />
      </button>
    </li>
  );
}
