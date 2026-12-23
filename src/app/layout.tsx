import type { Metadata } from "next";
import {
  Bebas_Neue,
  Cormorant_Garamond,
  Italiana,
  Outfit,
  Syne,
} from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-syne",
});

const italiana = Italiana({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-italiana",
});

const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
});

export const metadata: Metadata = {
  title: "KaliSnow Studio",
  description:
    "Custom music drop pages, 48-hour website makeovers, show kits, and merch mockups from KaliSnow Studio.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${cormorant.variable} ${syne.variable} ${italiana.variable} ${bebas.variable}`}
    >
      <head>
        <meta property="og:title" content="KaliSnow Studio" />
        <meta property="og:image" content="https://kaliwolf24.github.io/kalisnow-studio/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
