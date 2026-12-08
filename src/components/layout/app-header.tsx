import { Columns3, PanelTop } from "lucide-react";
import { usePalette } from "@/features/palette/store/palette-provider";
import { CopyMenu } from "@/components/feedback/copy-menu";
import { HistoryControls } from "@/features/palette/components/history-controls";
export function AppHeader() {
  const colors = usePalette((s) => s.colors);
  const view = usePalette((s) => s.view),
    setView = usePalette((s) => s.setView);
  return (
    <header className="app-header">
      <div className="brand">
        <h1>paintbox</h1>
        <span className="dots" aria-hidden="true">
          {colors.map((c) => (
            <i key={c.id} style={{ backgroundColor: c.hex }} />
          ))}
        </span>
      </div>
      <nav aria-label="Workspace" className="views">
        {(["palette", "preview"] as const).map((value) => (
          <button
            key={value}
            className={"view " + (view === value ? "selected" : "")}
            aria-pressed={view === value}
            onClick={() => setView(value)}
          >
            {value === "palette" ? <Columns3 /> : <PanelTop />}
            {value === "palette" ? "Palette" : "Preview"}
          </button>
        ))}
      </nav>
      <div className="header-actions">
        <HistoryControls />
        <CopyMenu />
      </div>
    </header>
  );
}
