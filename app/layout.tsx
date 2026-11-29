import type { Metadata } from "next";
import { Barlow, Public_Sans } from "next/font/google";
import "./globals.css";
import MenuLateral from "@/components/MenuLateral";
import MasquerSurPlanning from "@/components/MasquerSurPlanning";

const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public-sans" });
const barlow = Barlow({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-barlow" });

export const metadata: Metadata = {
  title: "FFSS 41",
  description: "Logiciel de la FFSS 41 : planning des DPS, formations, géolocalisation et simulateur",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${publicSans.variable} ${barlow.variable}`}>
      <body>
        <div className="flex min-h-screen flex-wrap items-stretch">
          <MasquerSurPlanning>
            <MenuLateral />
          </MasquerSurPlanning>
          <div className="min-w-0 flex-[999_1_560px] pb-8">{children}</div>
        </div>
      </body>
    </html>
  );
}
