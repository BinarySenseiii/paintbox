"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import {
  createPaletteStore,
  type InitialPalette,
  type PaletteState,
} from "@/features/palette/store/palette-store";

const Context = createContext<ReturnType<typeof createPaletteStore> | null>(
  null,
);
export function PaletteProvider({
  initial,
  children,
}: {
  initial?: InitialPalette;
  children: ReactNode;
}) {
  const [store] = useState(() => createPaletteStore(initial));
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePaletteApi() {
  const store = useContext(Context);
  if (!store) throw new Error("Paintbox requires a palette provider.");
  return store;
}
export function usePalette<T>(selector: (state: PaletteState) => T) {
  return useStore(usePaletteApi(), selector);
}
