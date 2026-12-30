import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wrong Number — Stories that answer back",
  description: "A cinematic interactive-fiction universe. Every conversation leaves a trace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
