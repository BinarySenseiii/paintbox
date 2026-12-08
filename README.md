# Paintbox

Paintbox is a five-color palette generator based on the supplied [design reference](design/reference.png). Generate a harmony, lock individual swatches and try the result on a sample print studio website. A share link contains the colors, mode and locks. Palette creation, preview and export run in the browser.

## Run locally

Use Node.js 26 LTS and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To serve the production build, run `npm run build` followed by `npm start`.

## Using Paintbox

- Click **Generate**, or press Space with focus on the page background. A focused button keeps its native Space action. Locking every swatch disables generation.
- Click a HEX value to copy it. **Copy palette** exports CSS custom properties, a newline-separated HEX list, or the current share URL. A selectable text dialog opens if the browser denies clipboard access.
- Undo and redo restore both colors and locks, up to 50 actions. Use Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z. The Palette and Preview screens share one history.
- The preview uses the five colors for page background, cards, primary actions, secondary accents and deep accents. Its dark switch recalculates display colors. The palette in the address bar stays intact.
- Share URLs use `?v=1&c=EEE8DF.D8A38C.B6363F.87294D.551B45&m=analogous&l=10100`. Invalid URLs recover to the reference palette. Refresh restores colors, mode and locks. Edit history lasts for the current session.

## Architecture

Files and folders use kebab-case (`color-swatch.tsx`, `use-url-sync.ts`). React components and hooks keep PascalCase and `useX` identifiers. Imports use the `@/` alias, and each feature owns its components, hooks, store and engine.

| Location                          | Responsibility                                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------ |
| `src/app`                         | App Router shell, metadata, global and responsive styles                             |
| `src/features/palette/engine`     | Seeded OKLCH generation, harmony constraints, Culori gamut mapping and WCAG contrast |
| `src/features/palette/store`      | Instance-scoped Zustand store, immutable snapshots and selectors                     |
| `src/features/palette/lib`        | Zod URL validation and export formats                                                |
| `src/features/palette/hooks`      | Browser history synchronization and shortcut ownership                               |
| `src/features/palette/components` | Swatches, locks, color editor, harmony modes, generate and history controls          |
| `src/features/preview`            | Sample website preview and its light/dark role tokens                                |
| `src/components`                  | App layout and header, copy menu, clipboard fallback dialog and toast                |
| `src/lib`                         | Browser utilities shared across features (clipboard)                                 |
| `src/tests`, `e2e`                | Vitest, React Testing Library, Playwright and axe checks                             |

Locked hues vote for a shared anchor after subtracting their mode-specific offsets. The engine weights those votes by chroma, ignores near-grey hues, and preserves locked objects exactly. Gamut mapping reduces chroma in OKLCH before conversion to six-digit sRGB HEX.

A static App Router page waits for validated query state before rendering swatches, so opening a shared link shows the intended palette on its first palette render. Assets and fonts are served locally. Once loaded, both views work offline within the same tab.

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

Playwright starts a production server on port 3191. For an installed Google Chrome, set `PAINTBOX_BROWSER_CHANNEL=chrome`. To test a deployment, set `PAINTBOX_TEST_URL` to its HTTPS URL. The suite covers all six requested viewport widths, keyboard operation, share restoration, clipboard failure, offline interaction, dark mode and automated accessibility.

## Deployment

Import this repository into Vercel with the Next.js preset, the repository root as the project directory, Node 26, and `main` as the production branch. The standard build command is `npm run build`. The app requires no environment secrets. The GitHub Actions workflow runs checks for pull requests and pushes to main.

With an authenticated Vercel project, `npx vercel deploy` creates a preview. Run the browser suite against its URL before promoting to production. Attach an owned domain in the project domain settings and apply the DNS records Vercel supplies. Check HTTPS, response headers, the console and Vercel deployment logs after rollout. Use Lighthouse for lab measurements and collect field Web Vitals separately for real-user performance.

## Troubleshooting

- **Generate is disabled.** Unlock one or more colors.
- **Copy manually appears.** Select and copy the export text. Clipboard access requires browser permission and HTTPS or localhost.
- **Original palette appears after opening a link.** Check that all five color values, the version, mode and five-bit mask are present.
- **Browser executable is missing.** Run `npx playwright install chromium` or set the installed Chrome channel as described above.
- **Development changes appear stale.** Stop the local server, rebuild with `npm run build`, then restart it. Use `npm run dev` for live development.
