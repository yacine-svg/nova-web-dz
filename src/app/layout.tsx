import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import SmoothScroll from "@/components/SmoothScroll";
import { site } from "@/config/site";
import { themeBootScript } from "@/lib/themeBoot";
import "./globals.css";

const marcellus = localFont({ src: "../fonts/marcellus.woff2", weight: "400", variable: "--font-marcellus", display: "swap" });
const figtree = localFont({ src: "../fonts/figtree.woff2", weight: "300 900", variable: "--font-figtree", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  alternates: { canonical: "/" },
  title: "Nova Web Dz | Sites web, applications, vidéos et visuels 3D en Algérie",
  description:
    "Sites web, applications mobiles, vidéos publicitaires, visuels 3D pour architectes, logos et rapports PFE. Prix en DA, demande sur WhatsApp. Nova Web Dz, Algérie.",
  openGraph: {
    title: "Nova Web Dz",
    description: "Sites web, applications, vidéos, visuels 3D, logos et rapports PFE. Prix en DA, demande sur WhatsApp.",
    locale: "fr_DZ",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#d8cec2" },
    { media: "(prefers-color-scheme: dark)", color: "#14161f" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${marcellus.variable} ${figtree.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
