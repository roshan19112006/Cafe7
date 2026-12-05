"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Offer, deleteOfferFromServer } from "@/data/offers";
import { useCart } from "@/context/CartContext";
import HeroCarousel from "@/components/HeroCarousel";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink,
  Phone,
  X,
  Eye,
  Clock,
  Trash2,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ArrowRight,
  MapPin,
  Flame,
  CalendarClock,
} from "lucide-react";

const WEEKDAY_FALLBACK_OFFER: Offer = {
  id: "weekday-collection-default",
  title: "The Café 7 Weekday Drop",
  badge: "WEEKDAY EXCLUSIVE",
  validTill: "Mon – Fri • 10:00 AM – 5:00 PM",
  description:
    "Mid-week cravings solved: specially priced Brioche Burger Combos, Shawarma Wraps, and Kids' Meals served fresh during daytime dine-in hours.",
  image: "/images/weekday-collection.jpg",
  createdAt: "",
};

const EASE_MODERN = [0.22, 1, 0.36, 1] as const;

export default function Home() {
  const router = useRouter();
  const {
    setIsCartOpen,
    offers,
    refreshOffers,
    isAdminLoggedIn,
    storeHours,
    menuCategories,
  } = useCart();

  const [activeOfferIndex, setActiveOfferIndex] = useState<number>(0);
  const [selectedOfferPreview, setSelectedOfferPreview] = useState<Offer | null>(null);
  const [isOfferPaused, setIsOfferPaused] = useState<boolean>(false);
  const [isMapOpen, setIsMapOpen] = useState<boolean>(false);

  const totalItemCount = useMemo(
    () => menuCategories.reduce((acc, cat) => acc + cat.items.length, 0),
    [menuCategories]
  );

  useEffect(() => {
    if (offers.length <= 1 || isOfferPaused) return;
    const timer = setInterval(() => {
      setActiveOfferIndex((prev) => (prev + 1) % offers.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [offers.length, isOfferPaused]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedOfferPreview(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const getWhatsAppOfferUrl = (offerTitle: string) => {
    const text = `Hi Café 7, I'd like to claim the "${offerTitle}" offer!`;
    return `https://wa.me/917200699989?text=${encodeURIComponent(text)}`;
  };

  const activeOfferList = offers.length > 0 ? offers : [WEEKDAY_FALLBACK_OFFER];
  const currentOffer = activeOfferList[activeOfferIndex % activeOfferList.length];

  const statusMeta = useMemo(() => {
    switch (storeHours.statusMode) {
      case "extended":
        return {
          label: "Extended Special Hours Today",
          dotCls: "bg-[#F4D27B]",
          pillCls: "bg-[#F4D27B]/15 text-[#F4D27B] border border-[#C9A24B]/60",
        };
      case "early-close":
        return {
          label: "Closing Early Today",
          dotCls: "bg-amber-400",
          pillCls: "bg-amber-500/15 text-amber-300 border border-amber-400/40",
        };
      case "closed":
        return {
          label: "Closed Today",
          dotCls: "bg-rose-500",
          pillCls: "bg-rose-500/15 text-rose-300 border border-rose-500/40",
        };
      default:
        return {
          label: "Open Today • Dine-In & Delivery",
          dotCls: "bg-[#16A34A]",
          pillCls: "bg-white/10 text-[#34D399] border border-white/15",
        };
    }
  }, [storeHours.statusMode]);

  return (
    <>
      {/* 1. General Café Hero Showcase with Explore the Menu CTA */}
      <HeroCarousel
        totalItemCount={totalItemCount}
        categoryCount={menuCategories.length}
        onOrderOnline={() => setIsCartOpen(true)}
        onExploreMenu={() => router.push("/menu")}
      />

      {/* 2. Visit Our Valasaravakkam Table & Editable Operating Hours */}
      <motion.section
        id="contact-section"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.55, ease: EASE_MODERN }}
        className="scroll-mt-24"
      >
        <div className="location-contact-section">
          {/* Jet Black & Gold Badge Operating Hours Panel */}
          <motion.div
            initial={{ opacity: 0, x: -24, scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ type: "spring", stiffness: 240, damping: 24, delay: 0.05 }}
            className="bg-[#111111] text-white border-2 border-[#C9A24B] rounded-[24px] p-6 sm:p-8 flex flex-col justify-between gap-5 shadow-[0_18px_40px_rgba(17,17,17,0.22)]"
          >
            <div>
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold mb-4 ${statusMeta.pillCls}`}>
                <span className={`w-2 h-2 rounded-full ${statusMeta.dotCls} animate-pulse`} />
                <span>{statusMeta.label}</span>
              </div>
              <div className="flex items-center gap-2 text-[#F4D27B] mb-1">
                <CalendarClock className="w-4 h-4" />
                <span className="text-[11px] font-extrabold uppercase tracking-[0.12em]">
                  Operating Hours
                </span>
              </div>
              <h4 className="font-serif text-xl sm:text-2xl font-bold text-white mb-2">
                {storeHours.daysLabel}
              </h4>
              <strong className="text-[#F4D27B] block text-lg sm:text-xl font-extrabold tracking-wide">
                {storeHours.regularHours}
              </strong>

              {storeHours.specialNotice && (
                <div className="mt-3 px-3.5 py-2 rounded-xl bg-white/8 border border-[#C9A24B]/50 text-xs text-[#F5EFE0] font-medium">
                  ★ {storeHours.specialNotice}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-[#C9A24B]/25">
              <span className="bg-[#F4D27B] text-[#111111] text-[10px] font-extrabold uppercase tracking-[0.08em] px-3 py-1.5 rounded-full">
                Dine-In
              </span>
              <span className="bg-white/10 text-[#F4D27B] border border-[#C9A24B]/50 text-[10px] font-extrabold uppercase tracking-[0.08em] px-3 py-1.5 rounded-full">
                Takeaway
              </span>
              <span className="bg-[#FC8019] text-white text-[10px] font-extrabold uppercase tracking-[0.08em] px-3 py-1.5 rounded-full">
                Swiggy &amp; Zomato
              </span>
            </div>
          </motion.div>

          {/* Address & Contact Controls */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ type: "spring", stiffness: 240, damping: 24, delay: 0.08 }}
          >
            <span className="section-tag">Find Our Kitchen</span>
            <h3 className="font-serif text-2xl sm:text-[2.15rem] text-[#111111] mb-3 leading-tight">
              Swing By Our <em className="not-italic text-[#9A6B14]">Valasaravakkam Table</em>
            </h3>

            <p className="text-sm sm:text-[0.96rem] text-[#2A241D] leading-[1.65] mb-6">
              Visit us for warm brioche burgers, iced specialty lattes, or sweet sundaes—prepared fresh to order every single day:
              <span className="flex items-start gap-2 mt-3 font-bold text-[#111111]">
                <MapPin className="w-4 h-4 text-[#9A6B14] shrink-0 mt-1" />
                <span>74, Radha Ave Main Rd, Velan Nagar, Valasaravakkam, Chennai 600087</span>
              </span>
            </p>

            <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3">
              <motion.a
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                href="tel:+917200699989"
                className="btn-editorial-primary py-3 px-5 justify-center"
              >
                <Phone className="w-4 h-4" />
                <span>Call +91 72006 99989</span>
              </motion.a>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setIsMapOpen((prev) => !prev)}
                className="btn-editorial-secondary py-3 px-5 justify-center"
              >
                <span>{isMapOpen ? "Close Interactive Map" : "Open Map Directions"}</span>
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Expandable Map Embed */}
        <AnimatePresence>
          {isMapOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -12 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EASE_MODERN }}
              className="-mt-4 sm:-mt-6 mb-10 sm:mb-14 overflow-hidden rounded-[26px] border-2 border-[#C9A24B] bg-white p-2.5 shadow-[0_14px_34px_rgba(17,17,17,0.12)]"
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#C9A24B]/30">
                <span className="font-serif font-bold text-[#111111] text-sm sm:text-base">
                  Café 7 — Valasaravakkam, Chennai
                </span>
                <a
                  href="https://maps.app.goo.gl/2rdQ6sEXDj48jW5s9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#9A6B14] hover:underline flex items-center gap-1"
                >
                  <span>Directions in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <iframe
                src="https://www.google.com/maps?q=74,%20Radha%20Ave%20Main%20Rd,%20Velan%20Nagar,%20Valasaravakkam,%20Chennai,%20Tamil%20Nadu%20600087&output=embed"
                title="Café 7 location"
                className="h-[300px] sm:h-[360px] w-full rounded-[18px] border-0 mt-2"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

      {/* 3. The Craft Story — Badge-Framed Split */}
      <section
        id="about-section"
        className="scroll-mt-24 mb-10 sm:mb-16 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-10 lg:gap-14 items-center"
      >
        <div className="order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5, ease: EASE_MODERN }}
          >
            <span className="section-tag">The Café 7 Way</span>
            <h2 className="font-serif text-2xl sm:text-[2.65rem] font-extrabold text-[#111111] leading-[1.12] mb-4">
              Freshly Crafted.{" "}
              <em className="not-italic text-[#9A6B14]">Zero Shortcuts</em>.
            </h2>
            <p className="text-sm sm:text-base text-[#2A241D] leading-[1.68] mb-5">
              From hand-breaded chicken fillets and buttered brioche to rich Arabica espresso shots and three-scoop ice cream sundaes, every ticket is prepared fresh the minute you order.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.55, delay: 0.06, ease: EASE_MODERN }}
            className="manifesto-quote-card"
          >
            <em className="font-serif text-base sm:text-[1.1rem] text-[#111111] not-italic leading-[1.55] block">
              &ldquo;Great food, honest ingredients, and warm hospitality make every café stop a great moment.&rdquo;
            </em>
          </motion.div>

          <div className="flex flex-col gap-3 mb-7">
            {[
              "Cooked strictly to order — zero pre-fried holding trays",
              "Signature dips, fresh brioche buns & real-fruit coolers",
              "Spotless kitchen standards across burgers, fries & desserts",
            ].map((point, idx) => (
              <motion.div
                key={point}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.4, delay: 0.08 + idx * 0.06, ease: EASE_MODERN }}
                className="flex items-center gap-3 text-sm sm:text-[0.94rem] text-[#111111] font-semibold"
              >
                <motion.span
                  initial={{ scale: 0.5 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.12 + idx * 0.06 }}
                  className="w-5 h-5 rounded-full bg-[#111111] border border-[#C9A24B] text-[#F4D27B] font-extrabold text-xs flex items-center justify-center shrink-0"
                >
                  ✓
                </motion.span>
                <span>{point}</span>
              </motion.div>
            ))}
          </div>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.4, delay: 0.18, ease: EASE_MODERN }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => router.push("/menu")}
            className="btn-editorial-primary py-3 px-6 inline-flex w-full sm:w-auto justify-center"
          >
            <span>Explore Full Menu ({totalItemCount} Items)</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Right Crest Stage */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, ease: EASE_MODERN }}
          className="manifesto-image-stage order-1 lg:order-2"
        >
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-[#C9A24B]/60 text-[#F4D27B] text-[11px] font-bold uppercase tracking-wider mb-3">
            <Flame className="w-3.5 h-3.5" />
            <span>Made Fresh on Order</span>
          </div>
          <motion.img
            initial={{ scale: 1.06 }}
            whileInView={{ scale: 1 }}
            animate={{ y: [0, -6, 0] }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{
              scale: { duration: 0.8, ease: EASE_MODERN },
              y: { duration: 4.2, repeat: Infinity, ease: "easeInOut" },
            }}
            src="/images/items/classic-big-crunch-burger.webp"
            alt="Café 7 Signature Big Crunch Burger"
            className="rounded-[20px] w-full object-contain max-h-[220px] sm:max-h-[340px] mx-auto drop-shadow-[0_18px_34px_rgba(0,0,0,0.45)]"
          />
        </motion.div>
      </section>

      {/* 4. Jet Black & Gold Badge Climax Band: Today's Kitchen Drops & Deals (#offers) */}
      <motion.section
        id="offers"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.55, ease: EASE_MODERN }}
        className="scroll-mt-24 mb-8 sm:mb-12 rounded-[30px] bg-[#111111] text-white p-6 sm:p-10 lg:p-12 border-2 border-[#C9A24B] outline-1 outline-[#F4D27B]/25 -outline-offset-8 shadow-[0_24px_60px_rgba(17,17,17,0.3)] relative overflow-hidden"
      >
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-7 sm:gap-10 items-center">
          {/* Left Copy Column */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2.5 flex-wrap mb-3">
              <span className="editorial-index-tag">EXCLUSIVE OFFERS</span>
              <span className="live-offer-badge">
                <span className="live-dot animate-pulse" />
                {activeOfferList.length}{" "}
                {activeOfferList.length === 1 ? "DROP LIVE" : "DROPS LIVE"}
              </span>
            </div>

            <h2 className="font-serif text-2xl sm:text-[2.4rem] font-extrabold text-white leading-[1.12] mb-3">
              Today&apos;s Kitchen <em className="not-italic text-[#F4D27B]">Specials</em>
            </h2>

            <p className="text-sm sm:text-[0.95rem] text-[#D7CFC1] leading-relaxed max-w-[500px] mb-6">
              Special bundles and counter deals updated straight from our kitchen portal. Claim on WhatsApp or explore the full menu.
            </p>

            <div>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => router.push("/menu")}
                className="inline-flex items-center justify-center gap-2 bg-[#F4D27B] text-[#111111] hover:bg-white font-extrabold text-xs sm:text-sm py-3 px-6 rounded-full transition cursor-pointer w-full sm:w-auto shadow-md"
              >
                <span>Explore Full Menu ({totalItemCount} Items)</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* Right Offer Card */}
          <div
            onMouseEnter={() => setIsOfferPaused(true)}
            onMouseLeave={() => setIsOfferPaused(false)}
            className="flex flex-col"
          >
            {activeOfferList.length > 1 && (
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-xs font-bold text-[#F4D27B]">
                  Offer {(activeOfferIndex % activeOfferList.length) + 1} of{" "}
                  {activeOfferList.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveOfferIndex(
                        (prev) =>
                          (prev - 1 + activeOfferList.length) % activeOfferList.length
                      )
                    }
                    className="p-1.5 rounded-full bg-white/10 border border-[#C9A24B]/50 text-[#F4D27B] hover:bg-[#C48A18] hover:text-white cursor-pointer transition"
                    aria-label="Previous offer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveOfferIndex((prev) => (prev + 1) % activeOfferList.length)
                    }
                    className="p-1.5 rounded-full bg-white/10 border border-[#C9A24B]/50 text-[#F4D27B] hover:bg-[#C48A18] hover:text-white cursor-pointer transition"
                    aria-label="Next offer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <AnimatePresence mode="wait">
              {currentOffer && (
                <motion.div
                  key={currentOffer.id}
                  initial={{ opacity: 0, x: 24, scale: 0.98 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -24, scale: 0.98 }}
                  transition={{ duration: 0.35, ease: EASE_MODERN }}
                  className="weekday-offer-card"
                >
                  <div
                    onClick={() => setSelectedOfferPreview(currentOffer)}
                    className="relative rounded-[16px] overflow-hidden h-[200px] sm:h-auto sm:aspect-[4/5] cursor-pointer bg-[#1C1712] border border-[#C9A24B]/60 group"
                    title="Click to inspect full drop poster"
                  >
                    <img
                      src={currentOffer.image}
                      alt={currentOffer.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-[#111111] border border-[#C9A24B] text-[#F4D27B] text-[9px] font-extrabold tracking-[0.06em] px-2.5 py-1 rounded-full uppercase shadow-sm">
                      {currentOffer.badge || "WEEKDAY EXCLUSIVE"}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex items-center gap-2.5 flex-wrap mb-2">
                      <span className="bg-[#C48A18]/20 text-[#F4D27B] border border-[#C9A24B]/40 text-[10px] sm:text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-[0.05em]">
                        SPECIAL DROP
                      </span>
                      {currentOffer.validTill && (
                        <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-[#E5DEC9] font-medium">
                          <Clock className="w-3.5 h-3.5 text-[#F4D27B]" />
                          <span>{currentOffer.validTill}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif text-lg sm:text-2xl font-bold text-white mb-2 leading-snug">
                      {currentOffer.title}
                    </h3>

                    <p className="text-xs sm:text-[0.86rem] text-[#D7CFC1] leading-relaxed mb-5 line-clamp-3">
                      {currentOffer.description}
                    </p>

                    <div className="flex items-center gap-2 flex-wrap">
                      <a
                        href={getWhatsAppOfferUrl(currentOffer.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-2.5 rounded-full text-xs font-bold transition shadow-sm whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Claim on WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setSelectedOfferPreview(currentOffer)}
                        className="inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-[#F4D27B] text-[#F4D27B] hover:text-[#111111] border border-[#C9A24B]/60 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Poster</span>
                      </button>

                      <a
                        href="https://www.swiggy.com/city/chennai/cafe-7-porur-rest1425555"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 bg-[#FC8019] hover:bg-[#E66F0C] text-white px-3.5 py-2.5 rounded-full text-xs font-bold transition"
                        title="Order on Swiggy"
                        aria-label="Order on Swiggy"
                      >
                        <span>Swiggy</span>
                      </a>

                      <a
                        href="https://www.zomato.com/chennai/cafe-7-valasaravakkam/order"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 bg-[#E23744] hover:bg-[#C82333] text-white px-3.5 py-2.5 rounded-full text-xs font-bold transition"
                        title="Order on Zomato"
                        aria-label="Order on Zomato"
                      >
                        <span>Zomato</span>
                      </a>

                      {isAdminLoggedIn &&
                        currentOffer.id !== "weekday-collection-default" && (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteOfferFromServer(currentOffer.id);
                              refreshOffers();
                            }}
                            className="p-2 rounded-full bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white transition ml-auto cursor-pointer"
                            title="Delete this offer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.section>

      {/* Offer Poster Lightbox Modal */}
      <AnimatePresence>
        {selectedOfferPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 overflow-y-auto"
            onClick={() => setSelectedOfferPreview(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="relative max-w-[480px] w-full bg-[#F7F1E2] border-2 border-[#C9A24B] rounded-[28px] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)] my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedOfferPreview(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B] hover:bg-[#9A6B14] hover:text-white flex items-center justify-center cursor-pointer transition z-10"
                aria-label="Close offer modal"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mb-3 pr-10">
                <span className="inline-block text-[11px] font-extrabold text-[#9A6B14] tracking-[0.1em] uppercase mb-1">
                  {selectedOfferPreview.badge || "WEEKDAY EXCLUSIVE"}
                </span>
                <h3 className="font-serif text-[1.4rem] font-bold text-[#111111] leading-snug">
                  {selectedOfferPreview.title}
                </h3>
              </div>

              <div className="rounded-[20px] overflow-hidden bg-white border border-[#C9A24B] shadow-sm mb-4 max-h-[50vh] flex items-center justify-center">
                <img
                  src={selectedOfferPreview.image}
                  alt={selectedOfferPreview.title}
                  className="max-h-[50vh] w-auto max-w-full object-contain block"
                />
              </div>

              <p className="text-[0.84rem] text-[#2A241D] leading-relaxed mb-5">
                {selectedOfferPreview.description}
              </p>

              <div className="flex flex-col gap-3">
                <a
                  href={getWhatsAppOfferUrl(selectedOfferPreview.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-[#111111] hover:bg-[#16A34A] text-[#F4D27B] hover:text-white border border-[#C9A24B] py-3.5 px-6 rounded-full text-[0.95rem] font-bold transition shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Claim Offer on WhatsApp</span>
                </a>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href="https://www.swiggy.com/city/chennai/cafe-7-porur-rest1425555"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-full bg-[#FC8019] hover:bg-[#E66F0C] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <span>Order on Swiggy</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                  <a
                    href="https://www.zomato.com/chennai/cafe-7-valasaravakkam/order"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-full bg-[#E23744] hover:bg-[#C82333] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <span>Order on Zomato</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
