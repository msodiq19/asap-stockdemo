import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "StockPilot | SME Inventory & Invoicing",
  description: "Know exactly what's in stock, what's selling, and when to reorder.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} ${playfair.variable} antialiased bg-white text-[#0f172a] min-h-screen font-sans`}
      >
        <div className="relative min-h-screen bg-subtle-grid">
          {children}
        </div>
      </body>
    </html>
  );
}
