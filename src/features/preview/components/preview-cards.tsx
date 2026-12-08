const pieces = [
  { name: "Arc Study", medium: "Curves and rhythm", design: "arc" },
  { name: "Soft Geometry", medium: "Shape and balance", design: "steps" },
  {
    name: "Counterform",
    medium: "Positive and negative space",
    design: "orbit",
  },
];
export function PrintArt({ design }: { design: string }) {
  return (
    <div className={"print-art " + design} aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}
export function PreviewCards() {
  return (
    <div className="sample-cards">
      {pieces.map((piece) => (
        <article key={piece.name}>
          <PrintArt design={piece.design} />
          <div>
            <h3>{piece.name}</h3>
            <p>{piece.medium}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
