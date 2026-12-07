import { Columns3, Copy, PanelTop } from "lucide-react";
import { usePalette } from "@/features/palette/store/PaletteProvider";
import { useCopy } from "../shared/CopyProvider";
import { HistoryControls } from "../palette/HistoryControls";
export function AppHeader() {
  const colors = usePalette(s => s.colors);
  const copy = useCopy();
  const view = usePalette(s => s.view), setView = usePalette(s => s.setView);
  return <header className="app-header"><div className="brand"><h1>paintbox</h1><span className="dots" aria-hidden="true">{colors.map(c => <i key={c.id} style={{backgroundColor:c.hex}}/>)}</span></div>
    <nav aria-label="Workspace" className="views">{(["palette", "preview"] as const).map(value =>
      <button key={value} className={"view " + (view === value ? "selected" : "")} aria-pressed={view === value} onClick={() => setView(value)}>
        {value === "palette" ? <Columns3/> : <PanelTop/>}{value === "palette" ? "Palette" : "Preview"}
      </button>)}</nav>
    <div className="header-actions"><HistoryControls/><button className="export-trigger" onClick={() => void copy(colors.map(c=>c.hex).join("\n"), "Palette copied")}><Copy/>Copy palette</button></div>
  </header>;
}
