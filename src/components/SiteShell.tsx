"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MENU_CATEGORIES } from "@/data/menu";
import { useCart } from "@/context/CartContext";
import SelectMenuModal from "@/components/SelectMenuModal";
import AdminManager from "@/components/AdminManager";
import {
  Search,
  ShoppingBag,
  CheckCircle2,
  ExternalLink,
  Phone,
  MapPin,
  X,
  Plus,
  Minus,
  UtensilsCrossed,
  Lock,
  ChevronDown,
  MessageCircle,
} from "lucide-react";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    cart,
    cartTotal,
    cartItemCount,
    updateCartQuantity,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    isMenuCardOpen,
    setIsMenuCardOpen,
    isAdminOpen,
    setIsAdminOpen,
    isPickerOpen,
    setIsPickerOpen,
    toastMessage,
    offers,
    setOffers,
    refreshOffers,
  } = useCart();

  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuCardZoomed, setIsMenuCardZoomed] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const totalItemCount = useMemo(
    () => MENU_CATEGORIES.reduce((acc, cat) => acc + cat.items.length, 0),
    []
  );

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setIsNavOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsNavOpen(false);
        setIsMenuCardOpen(false);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [setIsMenuCardOpen]);

  const isMenuPage = pathname?.startsWith("/menu");
  const isHomePage = pathname === "/";

  const navigateToMenuCategory = (catId: string) => {
    const target = catId && catId !== "all" ? `/menu?category=${encodeURIComponent(catId)}` : "/menu";
    router.push(target);
  };

  const handleSearchIconClick = () => {
    if (isMenuPage) {
      const input = document.getElementById("menu-search-input") as HTMLInputElement | null;
      if (input) {
        input.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => input.focus(), 250);
        return;
      }
    }
    router.push("/menu#menu-search-input");
  };

  const getWhatsAppOrderUrl = () => {
    if (cart.length === 0) return "#";
    let text = `*New Order from Café 7 Website*\n\n`;
    cart.forEach((c, idx) => {
      text += `${idx + 1}. ${c.displayName} x${c.quantity} - ₹${c.unitPrice * c.quantity}\n`;
    });
    text += `\n*Subtotal: ₹${cartTotal}* (taxes extra)\n`;
    text += `Please confirm my order and share preparation time. Thank you!`;
    return `https://wa.me/917200699989?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EA] text-[#111111]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-8 right-8 z-50 bg-[#F3E6C4] text-[#9A6B14] px-5 py-3.5 rounded-[14px] border-l-4 border-l-[#16A34A] outline-1 outline-[#C9A24B] shadow-[0_10px_25px_rgba(0,0,0,0.2)] flex items-center gap-2.5 text-sm font-semibold animate-in fade-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Fixed Top Navigation Bar matching cafe7.web.app */}
      <header
        ref={navRef}
        className={`cx-nav ${isScrolled ? "is-scrolled" : ""} ${isNavOpen ? "is-open" : ""}`}
      >
        <div className="cx-nav-left">
          <button
            type="button"
            className="cx-burger"
            aria-label="Open navigation"
            aria-expanded={isNavOpen}
            onClick={(e) => {
              e.stopPropagation();
              setIsNavOpen((prev) => !prev);
            }}
          >
            <span />
            <span />
            <span />
          </button>

          <Link href="/" className="cx-brand" aria-label="Café 7 Home">
            <span className="cx-logo-mark" role="img" aria-label="Café 7" />
            <span className="cx-wordmark">CAFÉ 7</span>
          </Link>
        </div>

        {/* Floating Hamburger Dropdown Panel */}
        <nav className="cx-links" aria-label="Main navigation">
          <Link
            href="/"
            onClick={() => setIsNavOpen(false)}
            className={`cx-links-item ${isHomePage ? "active" : ""}`}
          >
            <span>Home</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setIsNavOpen(false);
              setIsPickerOpen(true);
            }}
            className={`cx-links-item w-full text-left ${isMenuPage ? "active" : ""}`}
          >
            <span>Menu</span>
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                  isMenuPage
                    ? "bg-white/25 text-[#FFF8E1]"
                    : "bg-[rgba(216,168,88,0.25)] text-[#9A6B14]"
                }`}
              >
                14
              </span>
              <ChevronDown
                className={`w-4 h-4 ${isMenuPage ? "text-[#FFF8E1]" : "text-[#9A6B14]"}`}
              />
            </div>
          </button>

          <Link
            href="/#offers"
            onClick={() => setIsNavOpen(false)}
            className="cx-links-item"
          >
            <span>Offers</span>
            {offers.length > 0 && (
              <span className="text-[10px] font-extrabold uppercase bg-[#FFE4E6] text-[#E11D48] px-2 py-0.5 rounded-full">
                {offers.length} Live
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => {
              setIsNavOpen(false);
              setIsCartOpen(true);
            }}
            className="cx-links-item w-full text-left"
          >
            <span>Order</span>
            {cartItemCount > 0 && (
              <span className="text-[11px] font-extrabold bg-[#D48006] text-white px-2 py-0.5 rounded-full">
                {cartItemCount}
              </span>
            )}
          </button>

          <Link
            href="/#about-section"
            onClick={() => setIsNavOpen(false)}
            className="cx-links-item"
          >
            <span>About</span>
          </Link>

          <Link
            href="/#contact-section"
            onClick={() => setIsNavOpen(false)}
            className="cx-links-item"
          >
            <span>Contact</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setIsNavOpen(false);
              setIsMenuCardOpen(true);
            }}
            className="cx-links-item w-full text-left sm:hidden"
          >
            <span>Official Menu Card</span>
          </button>

          <a
            href="https://wa.me/917200699989"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsNavOpen(false)}
            className="cx-links-item sm:hidden"
          >
            <span>WhatsApp Us</span>
          </a>

          <button
            type="button"
            onClick={() => {
              setIsNavOpen(false);
              setIsAdminOpen(true);
            }}
            className="cx-links-item w-full text-left border-t border-[rgba(216,168,88,0.25)] mt-1 pt-3"
          >
            <span className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" />
              <span>Staff Portal</span>
            </span>
          </button>
        </nav>

        {/* Right Circular Icon Actions */}
        <div className="cx-actions">
          <button
            type="button"
            onClick={() => setIsMenuCardOpen(true)}
            className="cx-icon hidden sm:inline-flex"
            aria-label="Official Menu Card"
            title="Official Menu Card"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleSearchIconClick}
            className="cx-icon"
            aria-label="Search the menu"
            title="Search menu"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={2.2} />
          </button>

          <a
            href="https://wa.me/917200699989"
            target="_blank"
            rel="noopener noreferrer"
            className="cx-icon hidden sm:inline-flex"
            aria-label="WhatsApp Café 7"
            title="WhatsApp"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.9A11.82 11.82 0 0 0 12.05 0Zm0 21.79a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.88 9.88 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42-.08-.12-.27-.2-.57-.34Z" />
            </svg>
          </a>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="cx-icon cx-icon-solid"
            aria-label="Your Order"
            title="Your Order"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={2.2} />
            {cartItemCount > 0 && (
              <span className="cart-count-badge">{cartItemCount}</span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="page-content flex-1 pt-[calc(var(--cx-nav-h)+1.75rem)]">
        {children}
      </main>

      {/* Global Editorial Footer */}
      <footer className="bg-[#FBF6EA] text-[#9A6B14] border-t border-[rgba(169,116,28,0.2)] px-4 sm:px-12 pt-10 sm:pt-16 pb-8 sm:pb-10 mt-auto">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-7 sm:gap-10 pb-10 sm:pb-14 border-b border-[rgba(169,116,28,0.18)]">
            <div className="col-span-2 lg:col-span-1">
              <img
                src="/images/cafe7-logo-main.webp"
                alt="Café 7"
                className="cx-footer-logo mb-4 sm:mb-5"
              />
              <div className="font-serif text-base sm:text-[1.15rem] text-[#9A6B14] leading-[1.55] mb-3 sm:mb-4">
                &ldquo;Crafted with Integrity. Served with Care.&rdquo;
              </div>
              <p className="text-[#9A6B14] text-sm sm:text-[0.925rem] leading-[1.7] mb-5 max-w-[340px]">
                Your neighborhood gourmet café in Valasaravakkam, Chennai. Freshly crafted brioche burgers, loaded fries, and signature coffees.
              </p>
              <div className="flex items-center gap-3">
                <a
                  href="https://www.instagram.com/thecafe7.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-[rgba(169,116,28,0.12)] border border-[rgba(169,116,28,0.35)] flex items-center justify-center text-[#9A6B14] hover:bg-[#AA7937] hover:text-white hover:-translate-y-0.5 transition"
                  title="Instagram"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://wa.me/917200699989"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-[rgba(169,116,28,0.12)] border border-[rgba(169,116,28,0.35)] flex items-center justify-center text-[#9A6B14] hover:bg-[#AA7937] hover:text-white hover:-translate-y-0.5 transition"
                  title="WhatsApp"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-serif text-[1.2rem] text-[#9A6B14] font-bold mb-6">
                Quick Links
              </h4>
              <ul className="flex flex-col gap-3.5 text-[0.925rem] text-[#9A6B14]">
                <li>
                  <Link href="/" className="hover:text-[#D48006] transition">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/menu" className="hover:text-[#D48006] transition">
                    Full Menu ({totalItemCount} Items)
                  </Link>
                </li>
                <li>
                  <Link href="/#offers" className="hover:text-[#D48006] transition">
                    Offers &amp; Combos
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="hover:text-[#D48006] transition cursor-pointer"
                  >
                    Order Online
                  </button>
                </li>
                <li>
                  <Link href="/#about-section" className="hover:text-[#D48006] transition">
                    About Café 7
                  </Link>
                </li>
                <li>
                  <Link href="/#contact-section" className="hover:text-[#D48006] transition">
                    Contact &amp; Location
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-serif text-[1.2rem] text-[#9A6B14] font-bold mb-6">
                Menu Highlights
              </h4>
              <ul className="flex flex-col gap-3.5 text-[0.925rem] text-[#9A6B14]">
                <li>
                  <Link href="/menu?category=burgers" className="hover:text-[#D48006] transition">
                    Gourmet Burgers (14)
                  </Link>
                </li>
                <li>
                  <Link href="/menu?category=wraps" className="hover:text-[#D48006] transition">
                    Fresh Wraps (5)
                  </Link>
                </li>
                <li>
                  <Link href="/menu?category=chicken-tenders" className="hover:text-[#D48006] transition">
                    Crispy Tenders (7)
                  </Link>
                </li>
                <li>
                  <Link href="/menu?category=fries" className="hover:text-[#D48006] transition">
                    Loaded Fries (7)
                  </Link>
                </li>
                <li>
                  <Link href="/menu?category=coffee" className="hover:text-[#D48006] transition">
                    Specialty Coffee (11)
                  </Link>
                </li>
                <li>
                  <Link href="/menu?category=combos" className="hover:text-[#D48006] transition">
                    Value Combos (3)
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 lg:col-span-1">
              <h4 className="font-serif text-lg sm:text-[1.2rem] text-[#9A6B14] font-bold mb-4 sm:mb-6">
                Visit Us
              </h4>
              <div className="flex items-start gap-3 mb-4 text-[0.9rem] text-[#9A6B14] leading-relaxed">
                <MapPin className="w-4 h-4 shrink-0 mt-1" />
                <span>74, Radha Ave Main Rd, Velan Nagar, Valasaravakkam, Chennai 600087</span>
              </div>
              <div className="flex items-center gap-3 mb-4 text-[0.9rem] text-[#9A6B14]">
                <Phone className="w-4 h-4 shrink-0" />
                <a href="tel:+917200699989" className="hover:text-[#D48006]">
                  +91 72006 99989
                </a>
              </div>
              <div className="inline-block bg-[rgba(169,116,28,0.12)] text-[#9A6B14] px-4 py-2.5 rounded-[14px] text-[0.825rem] font-bold border border-[rgba(169,116,28,0.3)] mt-2">
                All days: 10 AM–10 PM
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-[0.85rem] text-[#9A6B14]">
            <span>© {new Date().getFullYear()} Café 7 Chennai. All rights reserved.</span>
            <div className="flex items-center gap-7">
              <Link href="/#contact-section" className="hover:text-[#D48006] transition">
                Privacy &amp; Hygiene
              </Link>
              <button
                type="button"
                onClick={() => setIsAdminOpen(true)}
                className="hover:text-[#D48006] transition cursor-pointer inline-flex items-center gap-1.5 font-semibold"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Staff Portal</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Select Menu Category Picker Modal */}
      <SelectMenuModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelectCategory={navigateToMenuCategory}
      />

      {/* Official Menu Card Modal */}
      {isMenuCardOpen && (
        <div
          className="fixed inset-0 z-[100] bg-[rgba(18,22,19,0.78)] backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => {
            setIsMenuCardOpen(false);
            setIsMenuCardZoomed(false);
          }}
        >
          <div
            className="bg-[#FBF6EA] border border-[rgba(169,116,28,0.35)] max-w-[960px] w-full rounded-[24px] p-5 sm:p-8 shadow-2xl relative my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setIsMenuCardOpen(false);
                setIsMenuCardZoomed(false);
              }}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[rgba(169,116,28,0.1)] text-[#111111] hover:bg-[#D48006] hover:text-white flex items-center justify-center cursor-pointer transition z-10"
              aria-label="Close menu card modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start justify-between gap-4 mb-5 pr-12 flex-wrap">
              <div>
                <h3 className="font-serif text-xl sm:text-2xl font-extrabold text-[#111111]">
                  Official Café 7 Main Menu Card
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#9A6B14] mt-1">
                  Burgers • Fries • Coffee • Shakes • Mojitos • Refreshers • Wraps • Combos
                </p>
              </div>
              <a
                href="/images/official-menu-card.jpg"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F3E6C4] text-[#9A6B14] border border-[#C9A24B] text-xs font-bold hover:bg-[#D48006] hover:text-white transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Full Resolution</span>
              </a>
            </div>

            <div
              onClick={() => setIsMenuCardZoomed((prev) => !prev)}
              className={`relative rounded-2xl bg-[#F3EBDA] outline-1 outline-[#C9A24B] shadow-[0_10px_30px_rgba(47,38,34,0.2)] flex items-center justify-center mb-3 select-none ${
                isMenuCardZoomed
                  ? "overflow-auto cursor-zoom-out max-h-[70vh]"
                  : "overflow-hidden cursor-zoom-in"
              }`}
              title="Click to zoom in/out"
            >
              <img
                src="/images/official-menu-card.jpg"
                alt="Official Café 7 Main Menu Card"
                className={`w-full max-h-[70vh] object-contain transition-transform duration-300 ${
                  isMenuCardZoomed ? "scale-150 origin-center" : ""
                }`}
              />
              {!isMenuCardZoomed && (
                <div className="absolute bottom-3 right-3 bg-[rgba(243,230,196,0.94)] text-[#9A6B14] px-3 py-1.5 rounded-full text-[11px] font-semibold pointer-events-none">
                  Click image to toggle zoom
                </div>
              )}
            </div>

            <p className="text-center text-xs text-[#9A6B14]">
              Verified print resolution card. Every digital item and price on this site matches this exact menu.
            </p>
          </div>
        </div>
      )}

      {/* Cart / Order Drawer */}
      {isCartOpen && (
        <div
          className="fixed inset-0 z-[100] bg-[rgba(38,34,29,0.65)] backdrop-blur-xs flex justify-end"
          onClick={() => setIsCartOpen(false)}
        >
          <div
            className="w-full max-w-[440px] bg-[#FFF8E1] h-[100dvh] flex flex-col justify-between shadow-[-6px_0_32px_rgba(47,38,34,0.3)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 bg-[#F3E6C4] text-[#9A6B14] flex items-center justify-between border-b border-[rgba(212,128,6,0.3)] outline-1 outline-[#C9A24B]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#D48006]" />
                <h3 className="font-serif text-xl font-bold text-[#3D2605] m-0">
                  Your Order
                </h3>
                <span className="text-xs font-extrabold bg-[rgba(180,100,0,0.16)] text-[#4A2E00] px-2.5 py-0.5 rounded-full border border-[rgba(180,100,0,0.35)]">
                  {cartItemCount} items
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-full bg-[rgba(180,100,0,0.1)] border border-[rgba(180,100,0,0.25)] text-[#3D2605] hover:bg-[rgba(180,100,0,0.2)] cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="py-20 text-center flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-[#F7E1C3] text-[#D48006] flex items-center justify-center mb-4">
                    <UtensilsCrossed className="w-8 h-8" />
                  </div>
                  <h4 className="font-serif text-xl font-bold text-[#111111] mb-1">
                    Your bag is empty
                  </h4>
                  <p className="text-sm text-[#9A6B14] max-w-[260px] mb-6">
                    Click &ldquo;Add&rdquo; on any item in the Menu to start ordering.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      router.push("/menu");
                    }}
                    className="px-6 py-3 rounded-full bg-gradient-to-br from-[#D48006] to-[#B06800] text-white text-sm font-bold shadow-md cursor-pointer"
                  >
                    Browse Full Menu
                  </button>
                </div>
              ) : (
                cart.map(({ cartKey, item, unitPrice, displayName, quantity }) => (
                  <div
                    key={cartKey}
                    className="p-3.5 rounded-[14px] bg-white border border-[rgba(169,116,28,0.15)] flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-[rgba(169,116,28,0.15)] bg-[#FBF6EA]">
                      <Image src={item.image} alt={item.name} fill className="object-contain p-1" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-3 h-3 rounded-[3px] border flex items-center justify-center shrink-0 ${
                            item.isVeg ? "border-[#16A34A]" : "border-[#DC2626]"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.isVeg ? "bg-[#16A34A]" : "bg-[#DC2626]"
                            }`}
                          />
                        </span>
                        <h4 className="text-xs font-bold text-[#26221D] line-clamp-2">
                          {displayName}
                        </h4>
                      </div>
                      <span className="text-xs font-extrabold text-[#D48006] mt-1 block">
                        ₹{unitPrice * quantity}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 bg-[#FFF8E1] px-2.5 py-1 rounded-full border border-[rgba(169,116,28,0.2)]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(cartKey, -1)}
                        className="text-[#9A6B14] hover:text-[#111111] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold text-[#111111] px-1">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(cartKey, 1)}
                        className="text-[#D48006] hover:text-[#111111] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-5 bg-white border-t-[1.5px] border-[rgba(169,116,28,0.12)] space-y-3.5">
                <div className="space-y-1.5 text-sm text-[#9A6B14]">
                  <div className="flex justify-between">
                    <span>Items Total</span>
                    <span className="font-semibold">₹{cartTotal}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#7A5310]">
                    <span>Applicable Taxes</span>
                    <span>Exclusive</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-[#111111] pt-2 border-t border-[rgba(169,116,28,0.1)]">
                    <span>Total Estimate</span>
                    <span className="text-[#D48006] text-lg">₹{cartTotal}</span>
                  </div>
                </div>

                <a
                  href={getWhatsAppOrderUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between w-full py-3.5 px-4 rounded-full bg-gradient-to-br from-[#D48006] to-[#B06800] hover:from-[#E58D07] hover:to-[#C47500] text-white font-bold text-sm shadow-[0_4px_16px_rgba(212,128,6,0.35)] transition"
                >
                  <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                    <MessageCircle className="w-4 h-4" />
                  </span>
                  <span>Send Order to WhatsApp</span>
                  <span className="bg-white/25 px-2.5 py-0.5 rounded-full text-xs font-extrabold">
                    ₹{cartTotal}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full text-center text-xs font-semibold text-[#9A6B14] hover:text-[#DC2626] underline cursor-pointer"
                >
                  Clear order bag
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Manager Modal */}
      <AdminManager
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        onOffersChange={(updated) => {
          if (updated) {
            setOffers(updated);
          } else {
            refreshOffers();
          }
        }}
      />
    </div>
  );
}
