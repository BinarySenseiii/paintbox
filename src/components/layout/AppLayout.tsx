"use client";
import { useSearchParams } from "next/navigation";
import { decodePalette } from "@/features/palette/lib/urlState";
import { useUrlSync } from "@/features/palette/hooks/useUrlSync";
import { useKeyboardShortcuts } from "@/features/palette/hooks/useKeyboardShortcuts";
import {
  PaletteProvider,
  usePalette,
} from "@/features/palette/store/PaletteProvider";
import { PreviewPage } from "../preview/PreviewPage";
import { PaletteGrid } from "../palette/PaletteGrid";
import { GenerateButton } from "../palette/GenerateButton";
import { PaletteModes } from "../palette/PaletteModes";
import { CopyProvider } from "../shared/CopyProvider";
import { Toast } from "../shared/Toast";
import { AppHeader } from "./AppHeader";
export function AppLayout() {
  const params = useSearchParams();
  return (
    <PaletteProvider initial={decodePalette(params).palette}>
      <CopyProvider>
        <Workspace />
      </CopyProvider>
    </PaletteProvider>
  );
}
function Workspace() {
  useUrlSync();
  useKeyboardShortcuts();
  const view = usePalette((s) => s.view);
  return (
    <div className="studio">
      <AppHeader />
      <main className="workspace">
        {view === "palette" ? <PaletteGrid /> : <PreviewPage />}
        <div className="toolbar">
          <PaletteModes />
          <GenerateButton />
        </div>
      </main>
      <Toast />
    </div>
  );
}
