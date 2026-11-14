import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Great_Vibes,
  Inter,
  Tiro_Devanagari_Hindi,
} from "next/font/google";
import { coupleNames, wedding, weddingDateLong } from "@/lib/config";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

/** Accents only — a line or two. Never body text; it is barely legible small. */
const script = Great_Vibes({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const devanagari = Tiro_Devanagari_Hindi({
  variable: "--font-deva",
  subsets: ["devanagari", "latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: `Shagun · ${coupleNames()}`,
  description: `Send your shagun and blessings to ${coupleNames()}, marrying in ${wedding.venue} on ${weddingDateLong()}.`,
  openGraph: {
    title: `Shagun · ${coupleNames()}`,
    description: `Send your shagun and blessings to ${coupleNames()}.`,
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${script.variable} ${body.variable} ${devanagari.variable} h-full antialiased`}
    >
      <body className="paper-texture flex min-h-full flex-col bg-paper text-ink">
        {children}
      </body>
    </html>
  );
}
