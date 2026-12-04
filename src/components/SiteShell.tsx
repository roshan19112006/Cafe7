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
import { MotionConfig, motion, AnimatePresence, useScroll, useSpring } from "framer-motion";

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

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const totalItemCount = useMemo(
    () => MENU_CATEGORIES.reduce((acc, cat) => acc + cat.items.length, 0),
    []
  );

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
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
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F6F4F0] text-[#171311]">
        {/* Top Scroll Progress Line */}
        <motion.div
          style={{ scaleX, transformOrigin: "left" }}
          className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#E85D2A] via-[#FF8A50] to-[#1E7F5C] z-[60] pointer-events-none"
        />

        {/* Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key={toastMessage}
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="fixed bottom-6 right-4 sm:bottom-8 sm:right-8 z-50 bg-[#171311] text-[#FAF8F5] px-5 py-3.5 rounded-full border border-white/15 shadow-[0_14px_32px_rgba(0,0,0,0.35)] flex items-center gap-2.5 text-sm font-semibold"
            >
              <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Architectural Frosted Top Navigation Bar */}
        <motion.header
          ref={navRef}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={`cx-nav ${isScrolled ? "is-scrolled" : ""} ${isNavOpen ? "is-open" : ""}`}
        >
          <div className="cx-nav-inner">
            <div className="cx-nav-left">
              <button
                type="button"
                className="cx-burger lg:hidden!"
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

              <Link href="/" className="cx-brand group" aria-label="Café 7 Home">
                <img
                  src="/images/cafe7-logo-main.webp"
                  alt="Café 7 Logo"
                  className="h-9 sm:h-10 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                />
                <span className="cx-wordmark">CAFÉ 7</span>
                <span className="hidden xl:inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#ECE7DF] text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#4E453F]">
                  Chennai
                </span>
              </Link>
            </div>

            {/* Centered Animated Desktop Pill Tabs */}
            <nav
              aria-label="Desktop navigation"
              className="hidden lg:flex items-center gap-1 bg-[#ECE7DF]/75 border border-black/8 rounded-full p-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]"
            >
              {[
                { id: "home", label: "Home", href: "/", active: isHomePage },
                { id: "menu", label: `Menu (${totalItemCount})`, href: "/menu", active: isMenuPage },
                { id: "combos", label: "Combos", href: "/#home-combos-section", active: false },
                { id: "visit", label: "Visit", href: "/#contact-section", active: false },
                { id: "drops", label: "Drops", href: "/#offers", active: false, badge: offers.length > 0 },
              ].map((tab) => {
                const content = (
                  <>
                    {tab.active && (
                      <motion.span
                        layoutId="topbar-active-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#171311] shadow-sm -z-10"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{tab.label}</span>
                      {tab.badge && (
                        <span className="w-2 h-2 rounded-full bg-[#E85D2A] animate-pulse" />
                      )}
                    </span>
                  </>
                );

                const cls = `relative px-4 py-1.5 rounded-full text-xs font-bold transition-colors z-10 cursor-pointer ${
                  tab.active ? "text-white" : "text-[#4E453F] hover:text-[#171311]"
                }`;

                return (
                  <Link key={tab.id} href={tab.href} className={cls}>
                    {content}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Cluster */}
            <div className="cx-actions">
              <Link
                href="/menu"
                className={`lg:hidden inline-flex items-center px-3 h-9 rounded-full text-xs font-bold transition ${
                  isMenuPage
                    ? "bg-[#E85D2A] text-white"
                    : "bg-[#ECE7DF] text-[#171311] hover:bg-[#171311] hover:text-white"
                }`}
              >
                Menu
              </Link>

              <button
                type="button"
                onClick={handleSearchIconClick}
                className="cx-icon"
                aria-label="Search the menu"
                title="Search menu"
              >
                <Search className="w-[16px] h-[16px]" strokeWidth={2.2} />
              </button>

              <button
                type="button"
                onClick={() => setIsMenuCardOpen(true)}
                className="cx-icon hidden sm:inline-flex"
                aria-label="Official Menu Card"
                title="Print Menu Card"
              >
                <svg
                  width="16"
                  height="16"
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

              <a
                href="https://wa.me/917200699989"
                target="_blank"
                rel="noopener noreferrer"
                className="cx-icon hidden md:inline-flex"
                aria-label="WhatsApp Café 7"
                title="WhatsApp"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45c6.55 0 11.89-5.34 11.89-11.9A11.82 11.82 0 0 0 12.05 0Zm0 21.79a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.88 9.88 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.89 9.88Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.42-.08-.12-.27-.2-.57-.34Z" />
                </svg>
              </a>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setIsCartOpen(true)}
                className="relative inline-flex items-center gap-2 h-9 sm:h-10 px-3.5 sm:px-4 rounded-full bg-[#171311] hover:bg-[#E85D2A] text-white text-xs font-bold shadow-sm transition cursor-pointer"
                aria-label="Your Order"
                title="Your Order"
              >
                <ShoppingBag className="w-[15px] h-[15px]" strokeWidth={2.3} />
                <span className="hidden sm:inline">Bag</span>
                <AnimatePresence mode="popLayout">
                  {cartItemCount > 0 && (
                    <motion.span
                      key={cartItemCount}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 24 }}
                      className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#E85D2A] group-hover:bg-white text-white text-[10px] font-extrabold"
                    >
                      {cartItemCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          {/* Clean Light Mobile Navigation Sheet */}
          <AnimatePresence>
            {isNavOpen && (
              <motion.nav
                initial={{ opacity: 0, y: -12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 360, damping: 30 }}
                aria-label="Main navigation"
                className="lg:hidden absolute top-[calc(100%+8px)] left-3 right-3 bg-white text-[#171311] rounded-3xl p-3 border border-black/10 shadow-[0_24px_60px_rgba(23,19,17,0.2)] flex flex-col gap-1 z-50 max-h-[80dvh] overflow-y-auto"
              >
                {[
                  { label: "Home", href: "/", active: isHomePage },
                  {
                    label: "Explore Menu",
                    href: "/menu",
                    active: isMenuPage,
                    badge: `${totalItemCount} Dishes`,
                    badgeTone: "bg-[#FFF1EB] text-[#E85D2A]",
                  },
                  { label: "Meal Combos", href: "/#home-combos-section" },
                  {
                    label: "Today's Drops",
                    href: "/#offers",
                    badge: offers.length > 0 ? `${offers.length} Live` : undefined,
                    badgeTone: "bg-[#1E7F5C] text-white",
                  },
                  { label: "Visit & Hours", href: "/#contact-section" },
                ].map((item, idx) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setIsNavOpen(false)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition ${
                        item.active
                          ? "bg-[#171311] text-white"
                          : "text-[#171311] hover:bg-[#F6F4F0]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.badge && (
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                            item.active
                              ? "bg-[#E85D2A] text-white"
                              : item.badgeTone
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </motion.div>
                ))}

                <div className="grid grid-cols-2 gap-2 pt-2 mt-1 border-t border-black/8">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNavOpen(false);
                      setIsMenuCardOpen(true);
                    }}
                    className="py-2.5 px-3 rounded-2xl bg-[#F6F4F0] hover:bg-[#ECE7DF] text-[#171311] text-xs font-bold transition cursor-pointer text-center"
                  >
                    Print Menu Card
                  </button>
                  <a
                    href="https://wa.me/917200699989"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsNavOpen(false)}
                    className="py-2.5 px-3 rounded-2xl bg-[#1E7F5C] hover:bg-[#176649] text-white text-xs font-bold transition text-center"
                  >
                    WhatsApp Us
                  </a>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.header>

        {/* Main Content */}
        <main className="page-content flex-1 pt-[calc(var(--cx-nav-h)+1.25rem)]">
          {children}
        </main>

        {/* Dark Obsidian Editorial Footer */}
        <footer className="bg-[#14110F] text-[#E6DDD3] border-t border-white/10 px-4 sm:px-12 pt-12 sm:pt-16 pb-8 sm:pb-10 mt-auto">
          <div className="max-w-[1400px] mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-8 sm:gap-10 pb-10 sm:pb-14 border-b border-white/10">
              <div className="col-span-2 lg:col-span-1">
                <img
                  src="/images/cafe7-logo-main.webp"
                  alt="Café 7"
                  className="cx-footer-logo mb-4 sm:mb-5"
                />
                <div className="font-serif text-base sm:text-[1.15rem] text-white leading-[1.55] mb-3">
                  &ldquo;Seared Fresh. Brewed Slow. Served Right.&rdquo;
                </div>
                <p className="text-[#A89D93] text-sm sm:text-[0.92rem] leading-[1.7] mb-5 max-w-[340px]">
                  Valasaravakkam&apos;s modern neighborhood kitchen — toasted brioche burgers, loaded fries, and barista pours made to order all day.
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href="https://www.instagram.com/thecafe7.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/8 border border-white/15 flex items-center justify-center text-[#FAF8F5] hover:bg-[#E85D2A] hover:border-[#E85D2A] hover:-translate-y-0.5 transition"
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
                    className="w-10 h-10 rounded-full bg-white/8 border border-white/15 flex items-center justify-center text-[#FAF8F5] hover:bg-[#1E7F5C] hover:border-[#1E7F5C] hover:-translate-y-0.5 transition"
                    title="WhatsApp"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                  </a>
                </div>
              </div>

              <div>
                <h4 className="font-serif text-[1.15rem] text-white font-bold mb-5">
                  Navigate
                </h4>
                <ul className="flex flex-col gap-3 text-[0.9rem] text-[#B8AEA4]">
                  <li>
                    <Link href="/" className="hover:text-[#FF8A50] transition">
                      Home Showcase
                    </Link>
                  </li>
                  <li>
                    <Link href="/menu" className="hover:text-[#FF8A50] transition">
                      Full Catalogue ({totalItemCount})
                    </Link>
                  </li>
                  <li>
                    <Link href="/#home-combos-section" className="hover:text-[#FF8A50] transition">
                      Meal Combos
                    </Link>
                  </li>
                  <li>
                    <Link href="/#offers" className="hover:text-[#FF8A50] transition">
                      Today&apos;s Drops
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setIsCartOpen(true)}
                      className="hover:text-[#FF8A50] transition cursor-pointer"
                    >
                      Your Order Bag
                    </button>
                  </li>
                  <li>
                    <Link href="/#contact-section" className="hover:text-[#FF8A50] transition">
                      Location &amp; Hours
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-serif text-[1.15rem] text-white font-bold mb-5">
                  Popular Cravings
                </h4>
                <ul className="flex flex-col gap-3 text-[0.9rem] text-[#B8AEA4]">
                  <li>
                    <Link href="/menu?category=burgers" className="hover:text-[#FF8A50] transition">
                      Brioche Burgers (14)
                    </Link>
                  </li>
                  <li>
                    <Link href="/menu?category=wraps" className="hover:text-[#FF8A50] transition">
                      Roasted Wraps (5)
                    </Link>
                  </li>
                  <li>
                    <Link href="/menu?category=chicken-tenders" className="hover:text-[#FF8A50] transition">
                      Golden Tenders (7)
                    </Link>
                  </li>
                  <li>
                    <Link href="/menu?category=fries" className="hover:text-[#FF8A50] transition">
                      Loaded Fries (7)
                    </Link>
                  </li>
                  <li>
                    <Link href="/menu?category=coffee" className="hover:text-[#FF8A50] transition">
                      Barista Coffee (11)
                    </Link>
                  </li>
                  <li>
                    <Link href="/menu?category=combos" className="hover:text-[#FF8A50] transition">
                      Combo Pairings (3)
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="col-span-2 lg:col-span-1">
                <h4 className="font-serif text-lg sm:text-[1.15rem] text-white font-bold mb-4 sm:mb-5">
                  Find Our Kitchen
                </h4>
                <div className="flex items-start gap-3 mb-4 text-[0.88rem] text-[#B8AEA4] leading-relaxed">
                  <MapPin className="w-4 h-4 shrink-0 mt-1 text-[#E85D2A]" />
                  <span>74, Radha Ave Main Rd, Velan Nagar, Valasaravakkam, Chennai 600087</span>
                </div>
                <div className="flex items-center gap-3 mb-4 text-[0.88rem] text-[#B8AEA4]">
                  <Phone className="w-4 h-4 shrink-0 text-[#E85D2A]" />
                  <a href="tel:+917200699989" className="hover:text-white transition">
                    +91 72006 99989
                  </a>
                </div>
                <div className="inline-block bg-white/8 text-[#FAF8F5] px-4 py-2 rounded-full text-xs font-bold border border-white/15 mt-1">
                  Open Daily: 10 AM – 10 PM
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-7 text-[0.82rem] text-[#8A7F76]">
              <span>© {new Date().getFullYear()} Café 7 Chennai. Craft kitchen &amp; coffee bar.</span>
              <div className="flex items-center gap-7">
                <Link href="/#about-section" className="hover:text-white transition">
                  Kitchen Standards
                </Link>
                <button
                  type="button"
                  onClick={() => setIsAdminOpen(true)}
                  className="hover:text-white transition cursor-pointer inline-flex items-center gap-1.5 font-semibold"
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
        <AnimatePresence>
          {isMenuCardOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
              onClick={() => {
                setIsMenuCardOpen(false);
                setIsMenuCardZoomed(false);
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
                className="bg-[#FAF8F5] border border-black/10 max-w-[960px] w-full rounded-[28px] p-5 sm:p-8 shadow-2xl relative my-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuCardOpen(false);
                    setIsMenuCardZoomed(false);
                  }}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#ECE7DF] text-[#171311] hover:bg-[#E85D2A] hover:text-white flex items-center justify-center cursor-pointer transition z-10"
                  aria-label="Close menu card modal"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-start justify-between gap-4 mb-5 pr-12 flex-wrap">
                  <div>
                    <h3 className="font-serif text-xl sm:text-2xl font-extrabold text-[#171311]">
                      Café 7 Printed Counter Menu
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-[#6E635C] mt-1">
                      Burgers • Loaded Fries • Coffee • Shakes • Mojitos • Coolers • Wraps • Combos
                    </p>
                  </div>
                  <a
                    href="/images/official-menu-card.jpg"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#171311] text-white text-xs font-bold hover:bg-[#E85D2A] transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open High-Res</span>
                  </a>
                </div>

                <div
                  onClick={() => setIsMenuCardZoomed((prev) => !prev)}
                  className={`relative rounded-2xl bg-[#ECE7DF] border border-black/10 shadow-inner flex items-center justify-center mb-3 select-none ${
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
                    <div className="absolute bottom-3 right-3 bg-[#171311]/85 text-white px-3 py-1.5 rounded-full text-[11px] font-semibold pointer-events-none">
                      Tap image to zoom
                    </div>
                  )}
                </div>

                <p className="text-center text-xs text-[#6E635C]">
                  Every item and price listed online matches our Valasaravakkam counter board.
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cart / Order Drawer */}
        <AnimatePresence>
          {isCartOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex justify-end"
              onClick={() => setIsCartOpen(false)}
            >
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", stiffness: 340, damping: 34 }}
                className="w-full max-w-[440px] bg-[#FAF8F5] h-[100dvh] flex flex-col justify-between shadow-[-12px_0_40px_rgba(0,0,0,0.28)]"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="px-6 py-5 bg-[#171311] text-white flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-5 h-5 text-[#E85D2A]" />
                    <h3 className="font-serif text-xl font-bold text-white m-0">
                      Your Order Bag
                    </h3>
                    <span className="text-xs font-extrabold bg-white/15 text-white px-2.5 py-0.5 rounded-full">
                      {cartItemCount} items
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    className="p-1.5 rounded-full bg-white/10 text-white hover:bg-[#E85D2A] cursor-pointer transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-5 space-y-3">
                  {cart.length === 0 ? (
                    <div className="py-16 text-center flex flex-col items-center">
                      <div className="w-16 h-16 rounded-2xl bg-[#FFF1EB] text-[#E85D2A] flex items-center justify-center mb-4">
                        <UtensilsCrossed className="w-8 h-8" />
                      </div>
                      <h4 className="font-serif text-xl font-bold text-[#171311] mb-1.5">
                        Nothing queued yet
                      </h4>
                      <p className="text-sm text-[#6E635C] max-w-[260px] mb-6">
                        Pick your favorite burgers, loaded fries, or iced coffees from the catalogue to start a pickup order.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCartOpen(false);
                          router.push("/menu");
                        }}
                        className="px-6 py-3 rounded-full bg-[#E85D2A] hover:bg-[#CC4A1B] text-white text-sm font-bold shadow-md cursor-pointer transition"
                      >
                        Explore Full Menu
                      </button>
                    </div>
                  ) : (
                    cart.map(({ cartKey, item, unitPrice, displayName, quantity }) => (
                      <div
                        key={cartKey}
                        className="p-3.5 rounded-2xl bg-white border border-black/8 flex items-center justify-between gap-3 shadow-xs"
                      >
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-black/8 bg-[#FAF9F6]">
                          <Image src={item.image} alt={item.name} fill className="object-contain p-1" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-3 h-3 rounded-[3px] border flex items-center justify-center shrink-0 ${
                                item.isVeg ? "border-[#1E7F5C]" : "border-[#DC2626]"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  item.isVeg ? "bg-[#1E7F5C]" : "bg-[#DC2626]"
                                }`}
                              />
                            </span>
                            <h4 className="text-xs font-bold text-[#171311] line-clamp-2">
                              {displayName}
                            </h4>
                          </div>
                          <span className="text-xs font-extrabold text-[#E85D2A] mt-1 block">
                            ₹{unitPrice * quantity}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 bg-[#F6F4F0] px-2.5 py-1 rounded-full border border-black/10">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(cartKey, -1)}
                            className="text-[#4E453F] hover:text-[#171311] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold text-[#171311] px-1">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(cartKey, 1)}
                            className="text-[#E85D2A] hover:text-[#171311] cursor-pointer"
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
                  <div className="p-5 bg-white border-t border-black/10 space-y-3.5">
                    <div className="space-y-1.5 text-sm text-[#4E453F]">
                      <div className="flex justify-between">
                        <span>Items Subtotal</span>
                        <span className="font-semibold text-[#171311]">₹{cartTotal}</span>
                      </div>
                      <div className="flex justify-between text-xs text-[#786D65]">
                        <span>Taxes &amp; Packing</span>
                        <span>Confirmed on order</span>
                      </div>
                      <div className="flex justify-between text-base font-extrabold text-[#171311] pt-2 border-t border-black/8">
                        <span>Estimated Total</span>
                        <span className="text-[#E85D2A] text-lg">₹{cartTotal}</span>
                      </div>
                    </div>

                    <a
                      href={getWhatsAppOrderUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between w-full py-3.5 px-4 rounded-full bg-[#1E7F5C] hover:bg-[#176649] text-white font-bold text-sm shadow-md transition"
                    >
                      <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                        <MessageCircle className="w-4 h-4" />
                      </span>
                      <span>Place via WhatsApp</span>
                      <span className="bg-white/20 px-2.5 py-0.5 rounded-full text-xs font-extrabold">
                        ₹{cartTotal}
                      </span>
                    </a>

                    <div className="grid grid-cols-2 gap-2.5">
                      <a
                        href="https://www.swiggy.com/city/chennai/cafe-7-porur-rest1425555"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 rounded-full bg-[#FC8019] hover:bg-[#E66F0C] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <span>Order on Swiggy</span>
                        <ExternalLink className="w-3 h-3 opacity-85" />
                      </a>
                      <a
                        href="https://www.zomato.com/chennai/cafe-7-valasaravakkam/order"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 rounded-full bg-[#E23744] hover:bg-[#C82333] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <span>Order on Zomato</span>
                        <ExternalLink className="w-3 h-3 opacity-85" />
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={clearCart}
                      className="w-full text-center text-xs font-semibold text-[#786D65] hover:text-[#DC2626] underline cursor-pointer"
                    >
                      Clear bag
                    </button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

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
    </MotionConfig>
  );
}
