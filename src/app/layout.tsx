import type { Metadata } from "next";
import BrandCursor from "./brand-cursor";
import { previewMotion } from "./motion-preference";
import "./globals.css";

export const metadata: Metadata = {
  title: "HAR MAF — Анхны коллекц",
  description: "HAR MAF-ийн анхны коллекцын худи, сүлжмэл малгай, M загварын бөгжтэй танилцаарай.",
  icons: { icon: "/hero/har-maf.webp" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className="antialiased" data-preview-motion={previewMotion || undefined}>
      <body>{children}<BrandCursor /></body>
    </html>
  );
}
