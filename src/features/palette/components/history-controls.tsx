import { Undo2, Redo2 } from "lucide-react";
import { usePalette } from "@/features/palette/store/palette-provider";
export function HistoryControls() {
  const undo = usePalette((s) => s.undo),
    redo = usePalette((s) => s.redo);
  const canUndo = usePalette((s) => !!s.past.length),
    canRedo = usePalette((s) => !!s.future.length);
  return (
    <>
      <button
        className="icon-button"
        disabled={!canUndo}
        onClick={undo}
        aria-label="Undo"
        title="Undo (Ctrl/⌘ Z)"
      >
        <Undo2 />
      </button>
      <button
        className="icon-button"
        disabled={!canRedo}
        onClick={redo}
        aria-label="Redo"
        title="Redo (Ctrl/⌘ Shift Z)"
      >
        <Redo2 />
      </button>
    </>
  );
}
