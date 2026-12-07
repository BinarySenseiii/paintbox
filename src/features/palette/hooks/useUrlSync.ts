import { useEffect } from "react";
import { usePaletteApi } from "../store/PaletteProvider";
import { decodePalette, paletteUrl } from "../lib/urlState";

export function useUrlSync() {
  const store = usePaletteApi();
  useEffect(() => {
    function sync() {
      const url = paletteUrl(window.location.href, store.getState());
      if (url === window.location.href) return;
      try {
        window.history.replaceState(window.history.state, "", url);
      } catch {
        store
          .getState()
          .notify(
            "Address bar unavailable. Use Copy share link to share this palette.",
          );
      }
    }
    function restore() {
      const { palette, invalid } = decodePalette(
        new URLSearchParams(window.location.search),
      );
      store.getState().restore(palette);
      if (invalid)
        store
          .getState()
          .notify("Invalid palette link. Showing the original palette.");
    }
    if (decodePalette(new URLSearchParams(window.location.search)).invalid) {
      store
        .getState()
        .notify("Invalid palette link. Showing the original palette.");
    }
    sync();
    const unsubscribe = store.subscribe((state, prev) => {
      if (state.colors !== prev.colors || state.mode !== prev.mode) sync();
    });
    window.addEventListener("popstate", restore);
    return () => {
      unsubscribe();
      window.removeEventListener("popstate", restore);
    };
  }, [store]);
}
