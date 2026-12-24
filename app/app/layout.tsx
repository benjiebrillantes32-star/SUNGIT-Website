import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SiteAmbientPlayer } from "@/components/AmbientMusicPlayer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Welcome — Sungit Official Store",
  description: "Practical apps. Straightforward QR payment and proof verification.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} dark`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <LanguageProvider>
          {children}
          <SiteAmbientPlayer />
        </LanguageProvider>
      </body>
    </html>
  );
}
