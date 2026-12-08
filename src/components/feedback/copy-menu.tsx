import { useEffect, useId, useRef, useState } from "react";
import { Braces, Copy, Hash, Link2 } from "lucide-react";
import { usePaletteApi } from "@/features/palette/store/palette-provider";
import { exportCss, exportHex } from "@/features/palette/lib/export-palette";
import { paletteUrl } from "@/features/palette/lib/url-state";
import { useCopy } from "@/components/feedback/copy-provider";

export function CopyMenu() {
  const [open, setOpen] = useState(false);
  const id = useId(),
    group = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const store = usePaletteApi(),
    copy = useCopy();
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!group.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  const actions = [
    {
      name: "Copy HEX list",
      icon: Hash,
      value: () => exportHex(store.getState().colors),
      message: "HEX list copied",
    },
    {
      name: "Copy CSS variables",
      icon: Braces,
      value: () => exportCss(store.getState().colors),
      message: "CSS variables copied",
    },
    {
      name: "Copy share link",
      icon: Link2,
      value: () => paletteUrl(window.location.href, store.getState()),
      message: "Share link copied",
    },
  ];
  return (
    <div
      className="copy-menu"
      ref={group}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        className="export-trigger"
        ref={trigger}
        aria-controls={id}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Copy />
        Copy palette
      </button>
      <div
        className="export-options"
        id={id}
        hidden={!open}
        role="group"
        aria-label="Palette exports"
      >
        {actions.map(({ name, icon: Icon, value, message }) => (
          <button
            key={name}
            onClick={() => {
              const text = value();
              setOpen(false);
              trigger.current?.focus();
              void copy(text, message);
            }}
          >
            <Icon size={17} />
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
