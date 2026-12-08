import { ThemeToggle } from "@/features/preview/components/theme-toggle";
export function PreviewHeader({ onCollection }: { onCollection: () => void }) {
  return (
    <header className="sample-header">
      <strong className="sample-brand">
        <span aria-hidden="true">✳</span> Forme Studio
      </strong>
      <nav aria-label="Sample website">
        <button type="button" onClick={onCollection}>
          Collection
        </button>
        <ThemeToggle />
      </nav>
    </header>
  );
}
