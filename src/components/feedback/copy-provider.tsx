"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { usePalette } from "@/features/palette/store/palette-provider";

const Context = createContext<
  ((value: string, message: string) => Promise<boolean>) | null
>(null);
export function CopyProvider({ children }: { children: ReactNode }) {
  const notify = usePalette((s) => s.notify);
  const [manual, setManual] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const copy = useCallback(
    async (value: string, message: string) => {
      const copied = await copyText(value);
      if (copied) notify(message);
      else setManual(value);
      return copied;
    },
    [notify],
  );
  useEffect(() => {
    if (!manual) return;
    dialog.current?.showModal();
    field.current?.focus();
    field.current?.select();
  }, [manual]);
  return (
    <Context.Provider value={copy}>
      {children}
      <dialog
        ref={dialog}
        className="manual-dialog"
        aria-labelledby="manual-title"
        onClose={() => setManual("")}
      >
        <div className="dialog-heading">
          <h2 id="manual-title">Copy manually</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Close copy dialog"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        <p>Clipboard access is unavailable. Copy the selected text below.</p>
        <textarea
          ref={field}
          readOnly
          value={manual}
          aria-label="Export text"
          rows={6}
        />
      </dialog>
    </Context.Provider>
  );
}
export function useCopy() {
  const copy = useContext(Context);
  if (!copy) throw new Error("Paintbox requires a copy provider.");
  return copy;
}
