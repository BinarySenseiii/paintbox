import { Lock, LockOpen } from "lucide-react";
import type { PaletteColor } from "@/features/palette/types";
import { usePalette } from "@/features/palette/store/palette-provider";
export function LockButton({ color }: { color: PaletteColor }) {
  const toggle = usePalette((s) => s.toggleLock);
  const Icon = color.locked ? Lock : LockOpen;
  return (
    <button
      type="button"
      className="lock-button"
      aria-label={`${color.locked ? "Locked" : "Lock"} ${color.hex}`}
      aria-pressed={color.locked}
      onClick={() => toggle(color.id)}
    >
      <Icon size={18} aria-hidden="true" />
      {color.locked ? "Locked" : "Lock"}
    </button>
  );
}
