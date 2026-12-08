import { useEffect } from "react";
import { usePaletteApi } from "@/features/palette/store/palette-provider";

const textOwner =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]';
const spaceOwner =
  'button, a[href], summary, video, audio, [tabindex], [role="button"], [role="switch"], [role="checkbox"], [role="radio"], [role="slider"], [role="listbox"], [role="menuitem"]';
export function useKeyboardShortcuts() {
  const store = usePaletteApi();
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target;
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        document.querySelector("dialog[open]")
      )
        return;
      if (target instanceof Element && target.closest(textOwner)) return;
      const state = store.getState();
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        const history = event.shiftKey ? state.future : state.past;
        if (history.length) {
          event.preventDefault();
          if (!event.repeat) (event.shiftKey ? state.redo : state.undo)();
        }
        return;
      }
      if (
        event.code !== "Space" ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      if (target instanceof Element && target.closest(spaceOwner)) return;
      if (state.colors.every((color) => color.locked)) return;
      event.preventDefault();
      if (!event.repeat) state.generate();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [store]);
}
