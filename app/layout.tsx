import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AltierX-lite",
  description: "Draft a paper, an outline or a literature review. Check every claim against real sources.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
