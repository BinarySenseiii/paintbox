import { useRef, type CSSProperties } from "react";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { usePalette } from "@/features/palette/store/palette-provider";
import { previewTokens } from "@/features/preview/lib/preview-tokens";
import { PreviewHeader } from "@/features/preview/components/preview-header";
import {
  PreviewCards,
  PrintArt,
} from "@/features/preview/components/preview-cards";
import "./preview.css";

export function PreviewPage() {
  const colors = usePalette((s) => s.colors);
  const theme = usePalette((s) => s.previewTheme);
  const scroll = useRef<HTMLElement>(null);
  const collection = useRef<HTMLElement>(null);
  const about = useRef<HTMLElement>(null);
  function jump(section: HTMLElement | null) {
    if (section && scroll.current) {
      scroll.current.scrollTop +=
        section.getBoundingClientRect().top -
        scroll.current.getBoundingClientRect().top;
      section.focus({ preventScroll: true });
    }
  }
  return (
    <section
      ref={scroll}
      aria-label="Website preview"
      className="preview"
      data-theme={theme}
      style={previewTokens(colors, theme) as CSSProperties}
    >
      <PreviewHeader onCollection={() => jump(collection.current)} />
      <div className="sample-hero">
        <div>
          <p className="sample-byline">Independent print studio</p>
          <h2>
            Colour takes
            <br />
            <em>shape.</em>
          </h2>
          <p className="hero-description">
            A collection of graphic prints exploring the meeting point of
            colour, rhythm and form.
          </p>
          <div className="sample-actions">
            <button type="button" onClick={() => jump(collection.current)}>
              View collection <ArrowRight size={17} />
            </button>
            <button type="button" onClick={() => jump(about.current)}>
              Our process <ArrowDownRight size={17} />
            </button>
          </div>
        </div>
        <PrintArt design="hero-print" />
      </div>
      <section className="collection" ref={collection} tabIndex={-1}>
        <h2>Selected prints</h2>
        <PreviewCards />
      </section>
      <section className="sample-feature" ref={about} tabIndex={-1}>
        <h2>Our process</h2>
        <p>
          Each composition begins with cut paper. We move the shapes by hand,
          testing the space between them before translating the final
          arrangement into print.
        </p>
      </section>
      <footer className="sample-footer">
        <strong>Forme Studio</strong>
        <span>Independent art prints</span>
      </footer>
    </section>
  );
}
