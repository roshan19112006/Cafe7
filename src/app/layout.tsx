import type { Metadata } from "next";
import { Outfit, Fraunces } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import SiteShell from "@/components/SiteShell";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://cafe7.vercel.app"),
  title: "Café 7 – Flame-Seared Burgers & Specialty Coffee | Chennai",
  description:
    "Café 7 in Valasaravakkam, Chennai: artisanal brioche burgers, loaded fries, crisp wings, wraps, shakes, and barista-pulled coffee crafted to order.",
  keywords: ["Cafe 7", "coffee", "burgers", "Chennai", "premium cafe", "wings", "fries"],
  icons: {
    icon: "/images/cafe7-logo.webp",
  },
  openGraph: {
    title: "Café 7 — Burgers • Loaded Fries • Specialty Coffee",
    description:
      "Seared Fresh. Brewed Slow. Explore Café 7's handcrafted burgers, coolers, and barista pours in Valasaravakkam, Chennai.",
    images: ["/images/hero_burger.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full scroll-smooth ${outfit.variable} ${fraunces.variable}`}>
      <body className="min-h-full bg-[#F6F4F0] text-[#171311] antialiased">
        <CartProvider>
          <SiteShell>{children}</SiteShell>
        </CartProvider>
      </body>
    </html>
  );
}
