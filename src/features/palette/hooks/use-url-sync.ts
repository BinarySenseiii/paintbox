import { useEffect } from "react";
import { parseAsString, useQueryStates } from "nuqs";
import { usePaletteApi } from "@/features/palette/store/palette-provider";
import {
  decodePalette,
  encodePalette,
  paletteParams,
  type PaletteParam,
} from "@/features/palette/lib/url-state";

const queryParsers = {
  v: parseAsString,
  c: parseAsString,
  m: parseAsString,
  l: parseAsString,
};

/** True when the browser's address bar shows exactly these palette parameters. */
function addressBarShows(query: Record<PaletteParam, string | null>) {
  const current = new URLSearchParams(window.location.search);
  return paletteParams.every((key) => current.get(key) === query[key]);
}

/**
 * Keeps the palette and its share link in step, in both directions:
 * edits replace the current link, and Back/Forward or a pasted link restore
 * the palette. An invalid link shows the initial palette, a notice, and is
 * rewritten to the canonical link.
 */
export function useUrlSync() {
  const store = usePaletteApi();
  const [query, setQuery] = useQueryStates(queryParsers, {
    history: "replace",
    shallow: true,
    clearOnDefault: false,
  });
  const { v, c, m, l } = query;

  // Link → palette.
  useEffect(() => {
    const incoming = { v, c, m, l };
    // While our own write is still pending, nuqs reports the new values before
    // the address bar has them; the store is already correct, so skip.
    if (!addressBarShows(incoming)) return;
    const params = new URLSearchParams();
    for (const key of paletteParams) {
      const value = incoming[key];
      if (value !== null) params.set(key, value);
    }
    const { palette, invalid } = decodePalette(params);
    const state = store.getState();
    state.restore(palette);
    if (invalid) {
      state.notify("Invalid palette link. Showing the original palette.");
      void setQuery(encodePalette(store.getState())).catch(() => {});
    }
  }, [v, c, m, l, setQuery, store]);

  // Palette → link.
  useEffect(
    () =>
      store.subscribe((state, previous) => {
        if (state.colors === previous.colors && state.mode === previous.mode)
          return;
        void setQuery(encodePalette(state)).catch(() =>
          store.getState().notify("Could not update the share link."),
        );
      }),
    [setQuery, store],
  );
}
