import type { Metadata } from "next";
import "./globals.css";
import "./responsive.css";
import { NuqsAdapter } from "nuqs/adapters/next/app";
export const metadata: Metadata = {
  title: "Paintbox — Color Palette Generator",
  description:
    "Create five-color harmonies, lock your favorite shades, and preview, copy or share your palette.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  );
}
