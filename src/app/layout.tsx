import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari, Noto_Sans_Gurmukhi } from "next/font/google";
import { Providers } from "@/providers/Providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500"],
});

const notoGurmukhi = Noto_Sans_Gurmukhi({
  variable: "--font-noto-gurmukhi",
  subsets: ["gurmukhi"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "JyotiAI — Your AI astrology team",
  description:
    "AI-native Vedic astrology for Indian users. Accurate kundli, honest guidance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoDevanagari.variable} ${notoGurmukhi.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-ink text-cream">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
