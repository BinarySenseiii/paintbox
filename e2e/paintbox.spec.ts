import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const colors = (page: Page) =>
  page
    .locator("[data-color-id]")
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-hex")));
const generate = (page: Page) =>
  page.getByRole("button", { name: /^Generate/ }).click();
const state = (page: Page) => new URL(page.url()).searchParams;
const copy = async (page: Page, item: string) => {
  await page.getByRole("button", { name: "Copy palette" }).click();
  await page.getByRole("button", { name: item, exact: true }).click();
};
test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(
    page.getByRole("button", { name: "Copy palette" }),
  ).toBeVisible();
});
test("preserves two locked slots during generation", async ({ page }) => {
  await generate(page);
  const before = await colors(page);
  for (const index of [0, 2])
    await page.getByRole("button", { name: "Lock " + before[index] }).click();
  await generate(page);
  const after = await colors(page);
  expect(after[0]).toBe(before[0]);
  expect(after[2]).toBe(before[2]);
  expect(after[1]).not.toBe(before[1]);
  expect(state(page).get("l")).toBe("10100");
});
test("restores exact snapshots in both directions", async ({ page }) => {
  await generate(page);
  await generate(page);
  const second = await colors(page);
  await generate(page);
  const third = await colors(page);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  expect(await colors(page)).toEqual(second);
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  expect(await colors(page)).toEqual(third);
});
test("live preview changes palette and preserves it across dark mode", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  const preview = page.getByRole("region", { name: "Website preview" });
  const bg = () =>
    preview.evaluate((node) => getComputedStyle(node).backgroundColor);
  const before = await bg();
  await generate(page);
  const light = await bg();
  expect(light).not.toBe(before);
  const hex = state(page).get("c");
  await page.getByRole("button", { name: "Dark preview", exact: true }).click();
  expect(await bg()).not.toBe(light);
  expect(state(page).get("c")).toBe(hex);
  await page.getByRole("button", { name: "Dark preview", exact: true }).click();
  expect(await bg()).toBe(light);
});
test("copies CSS, HEX and a working share URL for a fresh context", async ({
  page,
  browser,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await generate(page);
  const saved = await colors(page);
  await page.getByRole("button", { name: "Lock " + saved[1] }).click();
  await page
    .getByRole("button", { name: "Complementary", exact: true })
    .click();
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await copy(page, "Copy CSS variables");
  expect(await clipboard()).toContain("--color-2: " + saved[1] + ";");
  await copy(page, "Copy HEX list");
  expect((await clipboard()).split(/\r?\n/)).toEqual(saved);
  await copy(page, "Copy share link");
  const other = await browser.newContext();
  try {
    const tab = await other.newPage();
    await tab.goto(await clipboard());
    await expect(
      tab.getByRole("button", { name: "Locked " + saved[1] }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(await colors(tab)).toEqual(saved);
    await expect(
      tab.getByRole("button", { name: "Complementary", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
  } finally {
    await other.close();
  }
});
async function tabTo(page: Page, label: string | RegExp) {
  const target = page.getByRole("button", { name: label, exact: true });
  for (let i = 0; i < 45; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  throw new Error("Keyboard focus did not reach " + label);
}
test("operates entirely from the keyboard", async ({ page }) => {
  await page.keyboard.press("Space");
  const generated = await colors(page);
  expect(generated[0]).not.toBe("#EEE8DF");
  const lock = page.getByRole("button", {
    name: new RegExp("^Lock(ed)? " + generated[0] + "$"),
  });
  await tabTo(page, "Lock " + generated[0]);
  await expect(lock).toBeFocused();
  expect(await lock.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe(
    "solid",
  );
  await page.keyboard.press("Space");
  await expect(lock).toHaveAttribute("aria-pressed", "true");
  expect(await colors(page)).toEqual(generated);
  await page.keyboard.press("Control+z");
  await expect(lock).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Control+Shift+z");
  await expect(lock).toHaveAttribute("aria-pressed", "true");
  await tabTo(page, "Preview");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("region", { name: "Website preview" }),
  ).toBeVisible();
});
test("restores browser history and normalizes an invalid shared URL", async ({
  page,
}) => {
  const original = await colors(page);
  await page.evaluate(() =>
    history.pushState(history.state, "", location.href),
  );
  await generate(page);
  const changed = await colors(page);
  await page.goBack();
  await expect.poll(() => colors(page)).toEqual(original);
  await page.goForward();
  await expect.poll(() => colors(page)).toEqual(changed);
  await page.goto("./?v=9&c=bad");
  await expect(page.getByRole("status")).toContainText("Invalid palette link");
  expect(await colors(page)).toEqual(original);
});
test("handles clipboard denial and protects text input shortcuts", async ({
  page,
}) => {
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("Denied")) },
    }),
  );
  const before = await colors(page);
  await copy(page, "Copy CSS variables");
  const field = page.getByRole("textbox", { name: "Export text" });
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(/--color-5:/);
  await page.keyboard.press("Space");
  await page.keyboard.press("Control+z");
  expect(await colors(page)).toEqual(before);
  await page.keyboard.press("Escape");
  await expect(field).toBeHidden();
});
test("keeps generation and preview working after the network goes offline", async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  await generate(page);
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Selected prints" }),
  ).toBeAttached();
});
for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test("responsive layout at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const view of ["Palette", "Preview"]) {
      await page.getByRole("button", { name: view, exact: true }).click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await expect(
        page.getByRole("button", { name: /^Generate/ }),
      ).toBeInViewport();
    }
  });
}
for (const width of [390, 1440]) {
  test(
    "axe accessibility and clean browser console at " + width + "px",
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      await page.setViewportSize({ width, height: 900 });
      await page.reload();
      await page.getByRole("button", { name: "Copy palette" }).click();
      for (const stage of ["export", "palette", "preview", "dark"]) {
        if (stage === "palette") await page.keyboard.press("Escape");
        if (stage === "preview")
          await page
            .getByRole("button", { name: "Preview", exact: true })
            .click();
        if (stage === "dark")
          await page
            .getByRole("button", { name: "Dark preview", exact: true })
            .click();
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(
          violations.map((v) => ({
            id: v.id,
            targets: v.nodes.map((n) => n.target),
          })),
        ).toEqual([]);
      }
      expect(errors).toEqual([]);
    },
  );
}

test("maintains hover contrast on a mid-grey and renders shared colors first", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const firstPalette = new MutationObserver(() => {
      const color = document
        .querySelector("[data-color-id]")
        ?.getAttribute("data-hex");
      if (color) {
        document.documentElement.dataset.firstSwatch = color;
        firstPalette.disconnect();
      }
    });
    firstPalette.observe(document, { childList: true, subtree: true });
  });
  await page.goto(
    "./?v=1&c=777777.D8A38C.B6363F.87294D.551B45&m=analogous&l=00000",
  );
  await page.getByRole("button", { name: "Lock #777777", exact: true }).hover();
  expect(await page.locator("html").getAttribute("data-first-swatch")).toBe(
    "#777777",
  );
  const results = await new AxeBuilder({ page }).include(".swatch").analyze();
  expect(results.violations).toEqual([]);
});
