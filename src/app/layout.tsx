import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Roboto_Serif } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import SiteShell from "@/components/SiteShell";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const robotoSerif = Roboto_Serif({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://cafe7.vercel.app"),
  title: "Café 7 – Freshly Crafted. Served with Care. | Valasaravakkam, Chennai",
  description:
    "Welcome to Café 7 in Valasaravakkam, Chennai. Indulge in gourmet brioche burgers, loaded fries, crispy wings, wraps, and specialty hot & iced coffees.",
  keywords: ["Cafe 7", "coffee", "burgers", "Chennai", "premium cafe", "wings", "fries"],
  icons: {
    icon: "/images/cafe7-logo.webp",
  },
  openGraph: {
    title: "Café 7 — Premium Burgers • Fries • Coffee",
    description:
      "Freshly Crafted. Served with Care. Explore the newly updated menu with burgers, coffee and desserts.",
    images: ["/images/hero_burger.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full scroll-smooth ${plusJakarta.variable} ${robotoSerif.variable}`}>
      <body className="min-h-full bg-[#FBF6EA] text-[#111111] antialiased">
        <CartProvider>
          <SiteShell>{children}</SiteShell>
        </CartProvider>
      </body>
    </html>
  );
}
