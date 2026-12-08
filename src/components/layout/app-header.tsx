import { Columns3, PanelTop } from "lucide-react";
import { CopyMenu } from "@/components/feedback/copy-menu";
import { HistoryControls } from "@/features/palette/components/history-controls";
import { usePalette } from "@/features/palette/store/palette-provider";
import type { AppView } from "@/features/palette/types";

const views: { value: AppView; label: string; icon: typeof Columns3 }[] = [
  { value: "palette", label: "Palette", icon: Columns3 },
  { value: "preview", label: "Preview", icon: PanelTop },
];

export function AppHeader() {
  const colors = usePalette((s) => s.colors);
  const view = usePalette((s) => s.view);
  const setView = usePalette((s) => s.setView);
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
        {views.map(({ value, label, icon: Icon }) => (
          <button
            type="button"
            key={value}
            className={view === value ? "view selected" : "view"}
            aria-pressed={view === value}
            onClick={() => setView(value)}
          >
            <Icon />
            {label}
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
