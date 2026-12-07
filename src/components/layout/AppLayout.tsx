"use client";
import { PaletteProvider } from "@/features/palette/store/PaletteProvider";
import { PaletteGrid } from "../palette/PaletteGrid";
import { GenerateButton } from "../palette/GenerateButton";
import { PaletteModes } from "../palette/PaletteModes";
import { CopyProvider } from "../shared/CopyProvider";
import { Toast } from "../shared/Toast";
import { AppHeader } from "./AppHeader";
export function AppLayout() {
  return <PaletteProvider><CopyProvider><div className="studio"><AppHeader/><main className="workspace"><PaletteGrid/>
    <div className="toolbar"><PaletteModes/><GenerateButton/></div></main><Toast/></div></CopyProvider></PaletteProvider>;
}
