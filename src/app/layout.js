// src/app/layout.js

import "./globals.css";

import CookieConsent from "@/components/CookieConsent";
import FavoritesProvider from "@/context/FavoritesProvider";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PublicSiteChrome from "@/components/PublicSiteChrome";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://www.urlaub-gosch.de"
)
  .trim()
  .replace(/\/+$/, "");

export const metadata = {
  // Makes relative canonical and Open Graph URLs absolute on every page.
  metadataBase: new URL(SITE_URL),
  title: "Urlaub Gosch – Ferienhäuser & Ferienwohnungen an der Ostsee",
  description: "Ferienhäuser und Ferienwohnungen an der Ostsee – persönlich vermittelt und betreut von Urlaub Gosch in Schönberg (Holstein).",
  applicationName: "Urlaub Gosch",
  keywords: ["Ferienhaus Ostsee", "Ferienwohnung Ostsee", "Schönberger Strand", "Probstei", "Urlaub mit Hund Ostsee", "Urlaub Gosch"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="de" className="scroll-smooth">
      <body className="min-h-screen bg-slate-50 text-slate-800 antialiased">
        <FavoritesProvider>
          <PublicSiteChrome><Header /></PublicSiteChrome>

          <main
            id="main"
            className="min-h-[60vh]"
          >
            {children}
          </main>

          <PublicSiteChrome><Footer /></PublicSiteChrome>
        </FavoritesProvider>

        <CookieConsent />
      </body>
    </html>
  );
}
