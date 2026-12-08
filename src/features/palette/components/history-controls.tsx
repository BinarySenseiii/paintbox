import { Redo2, Undo2 } from "lucide-react";
import { usePalette } from "@/features/palette/store/palette-provider";

export function HistoryControls() {
  const undo = usePalette((s) => s.undo);
  const redo = usePalette((s) => s.redo);
  const canUndo = usePalette((s) => s.past.length > 0);
  const canRedo = usePalette((s) => s.future.length > 0);
  return (
    <>
      <button
        type="button"
        className="icon-button"
        disabled={!canUndo}
        onClick={undo}
        aria-label="Undo"
        title="Undo (Ctrl/⌘ Z)"
      >
        <Undo2 />
      </button>
      <button
        type="button"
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
