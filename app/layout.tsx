import type { Metadata, Viewport } from "next";
import { Bebas_Neue, DM_Sans } from "next/font/google";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VFL Predictor",
  description: "Prédiction football virtuel par IA",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#08080f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${bebasNeue.variable} ${dmSans.variable}`}>
      <body style={{ fontFamily: "var(--font-body), sans-serif" }}>
        <div className="mx-auto min-h-screen w-full max-w-[1440px]">
          <main className="min-h-screen px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pt-8">
            {children}
          </main>
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
