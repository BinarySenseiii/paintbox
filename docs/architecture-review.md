# Architecture review — 2026-12-07

Produced with the `improve-codebase-architecture` skill (vocabulary from `codebase-design`), on branch `refactor/architecture`. Hot spots came from recent history: the color editor, nuqs URL sync and the palette store all changed in `98b8a2f`. Domain terms are defined in [GLOSSARY.md](../GLOSSARY.md).

| #   | Candidate                                                 | Strength        | Status                                            | Commit    |
| --- | --------------------------------------------------------- | --------------- | ------------------------------------------------- | --------- |
| 1   | Deepen the **Palette link** module                        | Strong          | Done. Also fixes the Back/invalid-link regression | `b7d4ad5` |
| 2   | Concentrate **History** in one commit step                | Strong          | Done                                              | `b7d4ad5` |
| 3   | Split `color-utils`; fix the url-state → store dependency | Strong          | Done                                              | `b7d4ad5` |
| 4   | Extract the color editor; drop the framer-motion adapter  | Strong          | Done                                              | `27cfb7b` |
| 5   | Render hygiene and static data                            | Worth exploring | Done, with one item skipped (see below)           | `369f278` |
| —   | Validate links with `zod/mini`                            | Bundle          | Done                                              | `464fa97` |
| —   | Studio design tokens, compact editor                      | Design          | Done                                              | `5eb2ca5` |

## 1. Palette link module

- **Problem:** `use-url-sync` rebuilt a full URL with `paletteUrl` just to read its parameters back. Its guard compared the address bar with the _canonical_ encoding, so it returned early for every bare or invalid link. Result: Back to a bare URL never restored the palette, and the "Invalid palette link" notice could never fire. The e2e test `restores browser history and normalizes an invalid shared URL` failed on `main`.
- **Change:** `url-state` owns `decodePalette` and `encodePalette`; `paletteUrl` is built on `encodePalette`. The hook skips an update only while its own write is still pending, meaning the address bar has not caught up with nuqs yet. It restores bare links and announces and rewrites invalid ones. `restore` is a no-op for an identical palette. Also dropped the four identity `createParser`s and the deprecated, no-op `throttleMs: 0`.
- **Tests:** encode/decode round trip, and bare link ≠ invalid link (`url-state.test.ts`). The e2e test passes again.

## 2. History

- **Problem:** `generate`, `toggleLock` and `setColor` each repeated the snapshot, redo-clearing and feedback logic, and `setColor` had its own HEX regex.
- **Change:** a single internal `commit(state, colors, message)`, with the 50-step cap in one constant. The store's interface is unchanged.

## 3. Engine split and dependency direction

- **Problem:** `lib/url-state` imported `initialPalette` from `store/palette-store`, so the link format depended on the store. `color-utils` mixed OKLCH conversion, slot data and a seeded PRNG, and the HEX regex existed in six copies with different case rules.
- **Change:** `engine/color` (`isHex`, `isCanonicalHex`, `normalizeHex`, `toOklch`), `engine/palette-slots` (slots, reference palette, `validColors`, `initialPalette`, `samePalette`) and `engine/random`. `Palette` is now a domain type in `types.ts`, the mode list lives in `engine/harmony`, and the unused `PaletteExport` type is gone.

## 4. Color editor and animation

- **Change:** `color-editor.tsx` has a single `apply()`. Focus moves into the HEX field on open and back to Edit on close, and Enter/Escape call `preventDefault` so focus moving to the Edit button can't reopen the editor. `color-swatch` is memoized and memoizes its contrast ink. The background fade is a CSS transition (the global reduced-motion rule still applies), and `framer-motion` is removed.

## 5. Render hygiene

- Done: hoisted the static copy actions, view list and harmony-icon data out of render; one selector per line; explicit `type="button"`.
- Skipped: memoizing `previewTokens` in `PreviewPage`. The component re-renders only when `colors` or `theme` change, and those are exactly the memo's inputs, so `useMemo` would add cost with no benefit (Vercel rule `rerender-simple-expression-in-memo`).
- No change needed: client boundaries. `app-layout.tsx` and the providers already declare `"use client"`, and `page.tsx` remains a server component.

## Checked, no change

- Security headers in `next.config.ts`: nosniff, DENY framing, HSTS, and a CSP with `frame-ancestors`/`object-src`/`base-uri`. There is no `script-src` because Next inlines bootstrap scripts; adding one would need nonces.
- Keep `previewTheme` and `view` in the palette store. They are session UI state that shares the store's lifetime.
- `npm audit`: 0 vulnerabilities.

## Measured

- Client JS (all chunks): **289.1 → 227.1 KB gzip (−21%)**, of which framer-motion accounts for 47.4 KB and zod/mini for 14.6 KB.
- Unit tests 29 → 35, all passing. E2E 16/17 → 17/17.
