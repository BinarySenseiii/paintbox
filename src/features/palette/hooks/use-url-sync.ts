import { useEffect, useMemo } from "react";
import { createParser, useQueryStates } from "nuqs";
import { usePaletteApi } from "@/features/palette/store/palette-provider";
import { decodePalette, paletteUrl } from "@/features/palette/lib/url-state";

const queryParsers = {
  v: createParser({ parse: (value) => value, serialize: (value) => value }),
  c: createParser({ parse: (value) => value, serialize: (value) => value }),
  m: createParser({ parse: (value) => value, serialize: (value) => value }),
  l: createParser({ parse: (value) => value, serialize: (value) => value }),
};

export function useUrlSync() {
  const store = usePaletteApi();
  const [query, setQuery] = useQueryStates(queryParsers, {
    history: "replace",
    shallow: true,
    clearOnDefault: false,
    throttleMs: 0,
  });
  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== null) params.set(key, value);
    }
    return params.toString();
  }, [query]);
  useEffect(() => {
    const { palette, invalid } = decodePalette(
      new URLSearchParams(queryString),
    );
    const expected = paletteUrl(window.location.href, palette);
    const incoming = new URL(window.location.href);
    const normalized = new URL(expected);
    for (const key of ["v", "c", "m", "l"]) {
      if (incoming.searchParams.get(key) !== normalized.searchParams.get(key))
        return;
    }
    const state = store.getState();
    if (
      state.colors.some(
        (color, i) =>
          color.hex !== palette.colors[i].hex ||
          color.locked !== palette.colors[i].locked,
      ) ||
      state.mode !== palette.mode
    ) {
      store.getState().restore(palette);
    }
    if (invalid)
      state.notify("Invalid palette link. Showing the original palette.");
  }, [queryString, store]);
  useEffect(() => {
    const sync = () => {
      const state = store.getState();
      const url = new URL(paletteUrl(window.location.href, state));
      void setQuery({
        v: url.searchParams.get("v"),
        c: url.searchParams.get("c"),
        m: url.searchParams.get("m"),
        l: url.searchParams.get("l"),
      }).catch(() =>
        store.getState().notify("Could not update the share link."),
      );
    };
    return store.subscribe((state, previous) => {
      if (state.colors !== previous.colors || state.mode !== previous.mode)
        sync();
    });
  }, [setQuery, store]);
}
