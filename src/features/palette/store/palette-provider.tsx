"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import type { Palette } from "@/features/palette/types";
import {
  createPaletteStore,
  type PaletteState,
  type PaletteStore,
} from "@/features/palette/store/palette-store";

const PaletteStoreContext = createContext<PaletteStore | null>(null);

export function PaletteProvider({
  initial,
  children,
}: {
  initial?: Palette;
  children: ReactNode;
}) {
  const [store] = useState(() => createPaletteStore(initial));
  return (
    <PaletteStoreContext.Provider value={store}>
      {children}
    </PaletteStoreContext.Provider>
  );
}

/** The store itself, for event handlers and effects that read state without subscribing. */
export function usePaletteApi() {
  const store = useContext(PaletteStoreContext);
  if (!store) throw new Error("Paintbox requires a palette provider.");
  return store;
}

/** Subscribe to a slice of palette state. Return primitives or stable references. */
export function usePalette<T>(selector: (state: PaletteState) => T) {
  return useStore(usePaletteApi(), selector);
}
