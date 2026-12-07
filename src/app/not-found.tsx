import Link from "next/link";
export default function NotFound() {
  return (
    <main className="missing">
      <h1>Page unavailable</h1>
      <Link href="/">Return to Paintbox</Link>
    </main>
  );
}
