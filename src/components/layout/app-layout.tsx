"use client";
import { useSearchParams } from "next/navigation";
import { decodePalette } from "@/features/palette/lib/url-state";
import { useUrlSync } from "@/features/palette/hooks/use-url-sync";
import { useKeyboardShortcuts } from "@/features/palette/hooks/use-keyboard-shortcuts";
import {
  PaletteProvider,
  usePalette,
} from "@/features/palette/store/palette-provider";
import { PreviewPage } from "@/features/preview/components/preview-page";
import { PaletteGrid } from "@/features/palette/components/palette-grid";
import { GenerateButton } from "@/features/palette/components/generate-button";
import { PaletteModes } from "@/features/palette/components/palette-modes";
import { CopyProvider } from "@/components/feedback/copy-provider";
import { Toast } from "@/components/feedback/toast";
import { AppHeader } from "@/components/layout/app-header";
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
