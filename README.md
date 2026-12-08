# Paintbox

![Paintbox showing the reference palette: five tall swatches from cream to plum, with Lock buttons, HEX values, harmony modes and the Generate button](design/reference.png)

Paintbox is a five-color palette generator. Generate a harmony, lock the swatches you like, fine-tune any color, and try the result on a sample print studio website. A share link carries the colors, mode and locks. Everything runs in the browser.

## Features

- **Five harmony modes**: random, monochrome, analogous, complementary and triadic. Locked colors steer the hues that get generated.
- **Locks and editing**: lock a swatch to keep it, or open its editor to pick a color or type a HEX value.
- **Undo and redo**: covers colors and locks, up to 50 steps.
- **Live preview**: a sample website styled with the palette, in light and dark themes.
- **Export**: CSS custom properties, a HEX list or a share link. If clipboard access is denied, a dialog shows the text to copy by hand.
- **Keyboard and accessibility**: fully keyboard-operable, responsive from 360px to 1920px wide, and checked with axe.

## Run locally

Use Node.js 26 and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To serve the production build, run `npm run build` followed by `npm start`.

## Using Paintbox

- Click **Generate**, or press Space with focus on the page background. A focused button keeps its own Space action. Locking every swatch disables generation.
- Hover a swatch and click the pencil to edit it. Drag in the picker or type a HEX value, then press Enter to apply or Escape to cancel.
- Click a HEX value to copy it. **Copy palette** exports CSS custom properties, a newline-separated HEX list or the current share link.
- Undo with Ctrl/Cmd+Z and redo with Ctrl/Cmd+Shift+Z. The Palette and Preview screens share one history.
- The preview uses the five colors for the page background, cards, primary actions, secondary accents and deep accents. Its dark switch recalculates the display colors and leaves the palette itself unchanged.
- Share links look like `?v=1&c=EEE8DF.D8A38C.B6363F.87294D.551B45&m=analogous&l=10100`.
  - Opening a link, refreshing, or using Back and Forward restores the colors, mode and locks.
  - An invalid link shows a notice and falls back to the reference palette.
  - Edit history lasts for the current session only.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Zustand, nuqs for URL state, Culori for OKLCH color math, zod/mini for link validation, react-colorful and Lucide icons. Styling is plain CSS with design tokens; there is no CSS framework. Tests use Vitest, React Testing Library, Playwright and axe.

## Scripts

| Command                | Purpose                                       |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Development server                            |
| `npm run build`        | Production build                              |
| `npm start`            | Serve the production build                    |
| `npm run format`       | Format every file with Prettier               |
| `npm run format:check` | Check formatting (runs in CI)                 |
| `npm run lint`         | ESLint with the Next.js rules                 |
| `npm run typecheck`    | Generate route types, then run `tsc --noEmit` |
| `npm test`             | Unit and component tests (Vitest)             |
| `npm run test:e2e`     | Browser tests against a production server     |

## Architecture

| Location                          | Responsibility                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| `src/app`                         | App Router shell, metadata, design tokens, reset and responsive styles               |
| `src/features/palette/engine`     | Seeded OKLCH generation, harmony constraints, Culori gamut mapping and WCAG contrast |
| `src/features/palette/store`      | Instance-scoped Zustand store, immutable snapshots and undo history                  |
| `src/features/palette/lib`        | Share link encoding and validation, export formats                                   |
| `src/features/palette/hooks`      | Share link synchronization and keyboard shortcuts                                    |
| `src/features/palette/components` | Swatches, locks, color editor, harmony modes, generate and history controls          |
| `src/features/preview`            | Sample website preview and its light/dark role tokens                                |
| `src/components`                  | App layout and header, copy menu, clipboard fallback dialog and toast                |
| `src/lib`                         | Browser utilities shared across features (clipboard)                                 |
| `src/tests`, `e2e`                | Vitest, React Testing Library, Playwright and axe checks                             |

Locked hues vote for a shared anchor hue after subtracting their mode-specific offsets. The engine weights those votes by chroma, ignores near-grey hues, and leaves locked colors exactly as they are. Gamut mapping reduces chroma in OKLCH before converting to six-digit sRGB HEX.

The page is a static App Router page. It validates the link before rendering any swatches, so a shared palette appears on the first render. Assets and fonts are served locally, and once loaded both views work offline in the same tab.

Further reading:

- [GLOSSARY.md](GLOSSARY.md): domain terms such as palette, slot, lock and harmony mode.
- [docs/architecture-review.md](docs/architecture-review.md): the latest architecture review and the changes it led to.

## Conventions

- **Naming**: files and folders use kebab-case (`color-swatch.tsx`, `use-url-sync.ts`). React components keep PascalCase names and hooks keep `useX` names.
- **Imports**: use the `@/` alias. Each feature owns its components, hooks, store and engine. Don't use barrel files.
- **Formatting**: Prettier settings live in [`.prettierrc.json`](.prettierrc.json). Run `npm run format` before committing; CI fails on unformatted files.
- **Agent skills**: project-level skills in `.claude/skills` are pinned by `skills-lock.json`. They cover architecture review, frontend design, React best practices and handoff notes. Restore them with `npx skills install`.

## Verification

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm audit
```

Playwright starts a production server on port 3191.

- To use an installed Google Chrome, set `PAINTBOX_BROWSER_CHANNEL=chrome`.
- To test a deployment, set `PAINTBOX_TEST_URL` to its HTTPS URL.

The suite covers all six viewport widths, keyboard operation, share-link restoration and browser history, clipboard failure, offline use, dark mode and automated accessibility checks.

## Deployment

Import this repository into Vercel with:

- the Next.js preset
- the repository root as the project directory
- Node 26
- `main` as the production branch

The standard build command is `npm run build`, and the app needs no environment secrets. The GitHub Actions workflow runs every check above on pull requests and on pushes to `main`.

With an authenticated Vercel project, `npx vercel deploy` creates a preview. Run the browser suite against its URL before promoting it to production.

To attach a domain you own, add it in the project's domain settings and apply the DNS records Vercel provides. After rollout, check:

- HTTPS
- response headers
- the browser console
- the Vercel deployment logs

Use Lighthouse for lab measurements, and collect field Web Vitals separately to see real-user performance.

## Troubleshooting

- **Generate is disabled.** Unlock one or more colors.
- **Copy manually appears.** Select and copy the export text. Clipboard access requires browser permission and HTTPS or localhost.
- **The original palette appears after opening a link.** The link is incomplete or invalid. Check that all five color values, the version, the mode and the five-digit lock mask are present.
- **Browser executable is missing.** Run `npx playwright install chromium`, or set the installed Chrome channel as described above.
- **CI fails on formatting.** Run `npm run format` and commit the result.
- **Development changes appear stale.** Stop the local server, rebuild with `npm run build`, then restart it. Use `npm run dev` for live development.
