// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import {
  PaletteProvider,
  usePalette,
} from "@/features/palette/store/palette-provider";
import { CopyProvider } from "@/components/feedback/copy-provider";
import { AppHeader } from "@/components/layout/app-header";
import { PaletteGrid } from "@/features/palette/components/palette-grid";
import { GenerateButton } from "@/features/palette/components/generate-button";
import { PaletteModes } from "@/features/palette/components/palette-modes";
import { PreviewPage } from "@/features/preview/components/preview-page";

function Panels() {
  return usePalette((s) => s.view) === "palette" ? (
    <PaletteGrid />
  ) : (
    <PreviewPage />
  );
}
function setup() {
  const user = userEvent.setup();
  render(
    <PaletteProvider>
      <CopyProvider>
        <AppHeader />
        <Panels />
        <PaletteModes />
        <GenerateButton />
      </CopyProvider>
    </PaletteProvider>,
  );
  return user;
}
afterEach(cleanup);
it("generates from a button and disables generation after five locks", async () => {
  const user = setup();
  const generate = screen.getByRole("button", { name: /Generate/ });
  await user.click(generate);
  expect(
    screen.queryByRole("button", { name: "Copy #EEE8DF" }),
  ).not.toBeInTheDocument();
  for (const button of screen.getAllByRole("button", { name: /^Lock #/ })) {
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
  }
  expect(generate).toBeDisabled();
  expect(generate).toHaveAccessibleDescription("Unlock a color to generate.");
});
it("selects a harmony, opens preview and toggles the website theme", async () => {
  const user = setup();
  await user.click(screen.getByRole("button", { name: "Triadic" }));
  expect(screen.getByRole("button", { name: "Triadic" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await user.click(screen.getByRole("button", { name: "Preview" }));
  await user.click(screen.getByRole("button", { name: "Dark preview" }));
  expect(
    screen.getByRole("region", { name: "Website preview" }),
  ).toHaveAttribute("data-theme", "dark");
});
it("copies an individual HEX and restores focus when the export menu closes", async () => {
  const user = setup();
  vi.stubGlobal("isSecureContext", true);
  const write = vi.spyOn(navigator.clipboard, "writeText");
  await user.click(screen.getByRole("button", { name: "Copy #EEE8DF" }));
  expect(write).toHaveBeenCalledWith("#EEE8DF");
  const trigger = screen.getByRole("button", { name: "Copy palette" });
  await user.click(trigger);
  await user.tab();
  expect(screen.getByRole("button", { name: "Copy HEX list" })).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  vi.unstubAllGlobals();
});
it("edits a swatch with a typed HEX, applies on Enter and cancels on Escape", async () => {
  const user = setup();
  await user.click(screen.getByRole("button", { name: "Edit #D8A38C" }));
  const field = screen.getByRole("textbox", { name: "Custom HEX color" });
  await user.clear(field);
  await user.type(field, "#12");
  expect(screen.getByRole("button", { name: "Apply color" })).toBeDisabled();
  await user.type(field, "ab56{Enter}");
  expect(
    screen.getByRole("button", { name: "Copy #12AB56" }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("group", { name: /^Edit / }),
  ).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Edit #12AB56" }));
  expect(
    screen.getByRole("textbox", { name: "Custom HEX color" }),
  ).toHaveFocus();
  await user.keyboard("{Escape}");
  expect(
    screen.queryByRole("group", { name: /^Edit / }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Edit #12AB56" })).toHaveFocus();
  expect(screen.getByRole("button", { name: "Undo" })).toBeEnabled();
});
