import { Columns3, Copy } from "lucide-react";
import { usePalette } from "@/features/palette/store/PaletteProvider";
import { useCopy } from "../shared/CopyProvider";
import { HistoryControls } from "../palette/HistoryControls";
export function AppHeader() {
  const colors = usePalette(s => s.colors);
  const copy = useCopy();
  return <header className="app-header"><div className="brand"><h1>paintbox</h1><span className="dots" aria-hidden="true">{colors.map(c => <i key={c.id} style={{backgroundColor:c.hex}}/>)}</span></div>
    <nav aria-label="Workspace" className="views"><span className="view selected"><Columns3/>Palette</span></nav>
    <div className="header-actions"><HistoryControls/><button className="export-trigger" onClick={() => void copy(colors.map(c=>c.hex).join("\n"), "Palette copied")}><Copy/>Copy palette</button></div>
  </header>;
}
