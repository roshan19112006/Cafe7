"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { MENU_CATEGORIES } from "@/data/menu";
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
  const { setIsCartOpen, offers, refreshOffers, isAdminLoggedIn } = useCart();

  const [activeOfferIndex, setActiveOfferIndex] = useState<number>(0);
  const [selectedOfferPreview, setSelectedOfferPreview] = useState<Offer | null>(null);
  const [isOfferPaused, setIsOfferPaused] = useState<boolean>(false);
  const [isMapOpen, setIsMapOpen] = useState<boolean>(false);
  const combosScrollRef = useRef<HTMLDivElement>(null);

  const scrollCombos = (dir: "left" | "right") => {
    if (!combosScrollRef.current) return;
    const step = combosScrollRef.current.clientWidth * 0.78;
    combosScrollRef.current.scrollBy({
      left: dir === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const totalItemCount = useMemo(
    () => MENU_CATEGORIES.reduce((acc, cat) => acc + cat.items.length, 0),
    []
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

  return (
    <>
      {/* 1. Inverted Split Hero Bento Showcase (Visual Stage Left / Copy Right) */}
      <HeroCarousel
        totalItemCount={totalItemCount}
        onOrderOnline={() => setIsCartOpen(true)}
        onExploreMenu={() => router.push("/menu")}
      />

      {/* 2. Signature Meal Pairings (Moved to #2 Position Right Under Hero) */}
      <section id="home-combos-section" className="scroll-mt-24 mb-12 sm:mb-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.5, ease: EASE_MODERN }}
          className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-black/10 pb-4 mb-6 sm:mb-8 gap-3"
        >
          <div>
            <span className="editorial-index-tag block mb-1">MEAL UPGRADES</span>
            <h2 className="font-serif text-2xl sm:text-[2.35rem] font-extrabold text-[#171311] leading-tight">
              Pair Any <em className="not-italic text-[#E85D2A]">Burger or Wrap</em>
            </h2>
            <p className="text-xs sm:text-[0.92rem] text-[#4E453F] mt-1">
              Complete your plate with golden seasoned fries and an ice-cold drink for one crisp price.
            </p>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
            <span className="category-header-count">
              3 Pairings Available
            </span>
            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                type="button"
                onClick={() => scrollCombos("left")}
                className="w-8 h-8 rounded-full bg-[#ECE7DF] hover:bg-[#171311] text-[#171311] hover:text-white border border-black/10 flex items-center justify-center transition cursor-pointer active:scale-95"
                aria-label="Scroll pairings left"
                title="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCombos("right")}
                className="w-8 h-8 rounded-full bg-[#E85D2A] hover:bg-[#CC4A1B] text-white flex items-center justify-center transition shadow-xs cursor-pointer active:scale-95"
                aria-label="Scroll pairings right"
                title="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>

        <div
          ref={combosScrollRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto pt-1 pb-4 px-2 -mx-2 scroll-smooth snap-x snap-mandatory"
          style={{ scrollbarWidth: "thin" }}
        >
          {[
            {
              name: "Fries + Any Soft Drink",
              badge: "CLASSIC DUO",
              img: "/images/items/combo-fries-soft-drink-v2.webp",
              desc: "Crisp salted skin-on fries alongside your go-to chilled fizz when paired with any burger or wrap.",
            },
            {
              name: "Fries + Any Refreshers",
              badge: "FAN FAVORITE",
              img: "/images/items/combo-fries-refreshers.png",
              desc: "Double crunch fries teamed up with any house sparkling refresher to cut through the heat.",
            },
            {
              name: "Fries + Lemonade",
              badge: "CITRUS LIFT",
              img: "/images/items/combo-fries-lemonade.png",
              desc: "Golden crisp fries poured beside a fresh-squeezed zesty lemonade on any burger or wrap order.",
            },
          ].map((combo, idx) => (
            <motion.div
              key={combo.name}
              initial={{ opacity: 0, y: 22, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ type: "spring", stiffness: 260, damping: 24, delay: idx * 0.07 }}
              whileHover={{ y: -6, scale: 1.01 }}
              className="combo-showcase-card w-[78vw] max-w-[310px] sm:w-[340px] lg:w-[calc((100%-3rem)/3)] lg:min-w-[320px] shrink-0 snap-start"
            >
              <div className="relative rounded-[20px] overflow-hidden aspect-[4/3] mb-4 bg-[#FAF9F6] border border-black/5">
                <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
                  <span className="dietary-tag veg" title="Vegetarian" />
                  <span className="bg-[#171311] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full tracking-[0.06em] uppercase shadow-sm">
                    {combo.badge}
                  </span>
                </div>
                <img
                  src={combo.img}
                  alt={combo.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="flex flex-col flex-1">
                <h3 className="font-serif text-xl font-bold text-[#171311] mb-1.5">
                  {combo.name}
                </h3>
                <p className="text-[0.86rem] text-[#4E453F] leading-relaxed mb-5 flex-1">
                  {combo.desc}
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => router.push("/menu?category=burgers")}
                  className="w-full py-3 px-4 rounded-full bg-[#ECE7DF] hover:bg-[#E85D2A] text-[#171311] hover:text-white text-[0.83rem] font-bold transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Build with a Burger or Wrap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. Visit Our Valasaravakkam Table (Moved Up + Inverted Column Sides) */}
      <motion.section
        id="contact-section"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.55, ease: EASE_MODERN }}
        className="scroll-mt-24"
      >
        <div className="location-contact-section">
          {/* Dark Obsidian Hours & Quick Service Block on LEFT */}
          <motion.div
            initial={{ opacity: 0, x: -24, scale: 0.97 }}
            whileInView={{ opacity: 1, x: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ type: "spring", stiffness: 240, damping: 24, delay: 0.05 }}
            className="bg-[#171311] text-white rounded-[24px] p-6 sm:p-8 flex flex-col justify-between gap-5 shadow-[0_18px_40px_rgba(23,19,17,0.2)]"
          >
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 text-[#34D399] rounded-full text-[11px] font-bold mb-4">
                <span className="beacon-dot" />
                <span>Kitchen Firing Now</span>
              </div>
              <h4 className="font-serif text-xl sm:text-2xl font-bold text-white mb-2">
                Serving Daily
              </h4>
              <p className="text-sm text-[#B8AEA4]">
                Every day of the week:{" "}
                <strong className="text-white block text-base mt-1">
                  10:00 AM – 10:00 PM
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
              <span className="bg-[#1E7F5C] text-white text-[10px] font-extrabold uppercase tracking-[0.08em] px-3 py-1.5 rounded-full">
                Dine-In
              </span>
              <span className="bg-white/10 text-white text-[10px] font-extrabold uppercase tracking-[0.08em] px-3 py-1.5 rounded-full">
                Takeaway
              </span>
              <span className="bg-[#E85D2A] text-white text-[10px] font-extrabold uppercase tracking-[0.08em] px-3 py-1.5 rounded-full">
                Swiggy &amp; Zomato
              </span>
            </div>
          </motion.div>

          {/* Address & Contact Controls on RIGHT */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ type: "spring", stiffness: 240, damping: 24, delay: 0.08 }}
          >
            <span className="section-tag">Neighborhood Spot • Chennai</span>
            <h3 className="font-serif text-2xl sm:text-[2.15rem] text-[#171311] mb-3 leading-tight">
              Swing By Our <em className="not-italic text-[#E85D2A]">Valasaravakkam Kitchen</em>
            </h3>

            <p className="text-sm sm:text-[0.96rem] text-[#4E453F] leading-[1.65] mb-6">
              Drop in for hot-off-the-grill plates, pick up fresh counter orders on your commute, or tap delivery to your doorstep:
              <span className="flex items-start gap-2 mt-3 font-semibold text-[#171311]">
                <MapPin className="w-4 h-4 text-[#E85D2A] shrink-0 mt-1" />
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
              className="-mt-4 sm:-mt-8 mb-12 sm:mb-16 overflow-hidden rounded-[26px] border border-black/10 bg-white p-2.5 shadow-[0_14px_34px_rgba(23,19,17,0.1)]"
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-black/8">
                <span className="font-serif font-bold text-[#171311] text-sm sm:text-base">
                  Café 7 — Valasaravakkam, Chennai
                </span>
                <a
                  href="https://maps.app.goo.gl/2rdQ6sEXDj48jW5s9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#E85D2A] hover:underline flex items-center gap-1"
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

      {/* 4. The Craft Story — Inverted Columns (Copy Left / Dark Stage Right) */}
      <section
        id="about-section"
        className="scroll-mt-24 mb-10 sm:mb-16 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-10 lg:gap-14 items-center"
      >
        {/* Left Copy Column (Swapped from Right!) */}
        <div className="order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5, ease: EASE_MODERN }}
          >
            <span className="section-tag">The Café 7 Way</span>
            <h2 className="font-serif text-2xl sm:text-[2.65rem] font-extrabold text-[#171311] leading-[1.12] mb-4">
              Hot Off the Grill.{" "}
              <em className="not-italic text-[#E85D2A]">Zero Shortcuts</em>.
            </h2>
            <p className="text-sm sm:text-base text-[#4E453F] leading-[1.68] mb-5">
              Born in Valasaravakkam, Café 7 pairs warm buttered brioche, crisp-coated chicken, and double-shot barista espresso—always made the instant your ticket hits our kitchen.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.55, delay: 0.06, ease: EASE_MODERN }}
            className="manifesto-quote-card"
          >
            <em className="font-serif text-base sm:text-[1.1rem] text-[#171311] not-italic leading-[1.55] block">
              &ldquo;Great comfort food never needs gimmicks—just honest seasoning, clean prep, and temperature-perfect serving every single time.&rdquo;
            </em>
          </motion.div>

          <div className="flex flex-col gap-3 mb-7">
            {[
              "Cooked strictly to order — zero pre-fried holding trays",
              "House-whisked sauces, bold spices & toasted brioche buns",
              "Spotless counter prep from morning espresso to late-night crunch",
            ].map((point, idx) => (
              <motion.div
                key={point}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.4, delay: 0.08 + idx * 0.06, ease: EASE_MODERN }}
                className="flex items-center gap-3 text-sm sm:text-[0.94rem] text-[#171311] font-medium"
              >
                <motion.span
                  initial={{ scale: 0.5 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.12 + idx * 0.06 }}
                  className="w-5 h-5 rounded-full bg-[#1E7F5C]/15 text-[#1E7F5C] font-extrabold text-xs flex items-center justify-center shrink-0"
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
            <span>See All {totalItemCount} Menu Creations</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Right Image Stage (Swapped from Left!) */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.6, ease: EASE_MODERN }}
          className="manifesto-image-stage order-1 lg:order-2"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#FF9D76] text-[11px] font-bold uppercase tracking-wider mb-3">
            <Flame className="w-3.5 h-3.5" />
            <span>Made When You Order</span>
          </div>
          <motion.img
            initial={{ scale: 1.08 }}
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

      {/* 5. Dark Obsidian Climax Band: Today's Kitchen Drops & Deals (#offers) */}
      <motion.section
        id="offers"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.55, ease: EASE_MODERN }}
        className="scroll-mt-24 mb-8 sm:mb-12 rounded-[32px] bg-[#171311] text-white p-6 sm:p-10 lg:p-12 border border-white/10 shadow-[0_24px_60px_rgba(23,19,17,0.28)] relative overflow-hidden"
      >
        <motion.div
          animate={{ scale: [1, 1.16, 1], opacity: [0.16, 0.26, 0.16] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#E85D2A] blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-7 sm:gap-10 items-center">
          {/* Left Copy Column */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2.5 flex-wrap mb-3">
              <span className="editorial-index-tag">CURATED SPECIALS</span>
              <span className="live-offer-badge">
                <span className="live-dot animate-pulse" />
                {activeOfferList.length}{" "}
                {activeOfferList.length === 1 ? "DROP LIVE" : "DROPS LIVE"}
              </span>
            </div>

            <h2 className="font-serif text-2xl sm:text-[2.4rem] font-extrabold text-white leading-[1.12] mb-3">
              Today&apos;s Kitchen <em className="not-italic text-[#FF8A50]">Drops</em>
            </h2>

            <p className="text-sm sm:text-[0.95rem] text-[#B8AEA4] leading-relaxed max-w-[500px] mb-6">
              Limited-hour counter deals and weekday feast bundles crafted straight from our Valasaravakkam kitchen. Claim instantly or order on delivery apps.
            </p>

            <div>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => router.push("/menu")}
                className="inline-flex items-center justify-center gap-2 bg-white text-[#171311] hover:bg-[#E85D2A] hover:text-white font-bold text-xs sm:text-sm py-3 px-6 rounded-full transition cursor-pointer w-full sm:w-auto"
              >
                <span>Explore Full {totalItemCount}-Item Catalogue</span>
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
                <span className="text-xs font-bold text-[#D7CFC6]">
                  Drop {(activeOfferIndex % activeOfferList.length) + 1} of{" "}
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
                    className="p-1.5 rounded-full bg-white/10 border border-white/15 text-white hover:bg-[#E85D2A] cursor-pointer transition"
                    aria-label="Previous offer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveOfferIndex((prev) => (prev + 1) % activeOfferList.length)
                    }
                    className="p-1.5 rounded-full bg-white/10 border border-white/15 text-white hover:bg-[#E85D2A] cursor-pointer transition"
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
                  className="relative rounded-[16px] overflow-hidden h-[200px] sm:h-auto sm:aspect-[4/5] cursor-pointer bg-[#241D1A] border border-white/15 group"
                  title="Click to inspect full drop poster"
                >
                  <img
                    src={currentOffer.image}
                    alt={currentOffer.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 bg-[#E85D2A] text-white text-[9px] font-extrabold tracking-[0.06em] px-2.5 py-1 rounded-full uppercase shadow-sm">
                    {currentOffer.badge || "WEEKDAY EXCLUSIVE"}
                  </span>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2.5 flex-wrap mb-2">
                    <span className="bg-white/10 text-[#FF9D76] text-[10px] sm:text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-[0.05em]">
                      SPECIAL DROP
                    </span>
                    {currentOffer.validTill && (
                      <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-[#D7CFC6] font-medium">
                        <Clock className="w-3.5 h-3.5 text-[#FF8A50]" />
                        <span>{currentOffer.validTill}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-lg sm:text-2xl font-bold text-white mb-2 leading-snug">
                    {currentOffer.title}
                  </h3>

                  <p className="text-xs sm:text-[0.86rem] text-[#B8AEA4] leading-relaxed mb-5 line-clamp-3">
                    {currentOffer.description}
                  </p>

                  <div className="flex items-center gap-2 flex-wrap">
                    <a
                      href={getWhatsAppOfferUrl(currentOffer.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#1E7F5C] hover:bg-[#176649] text-white px-4 py-2.5 rounded-full text-xs font-bold transition shadow-sm whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Claim on WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setSelectedOfferPreview(currentOffer)}
                      className="inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white text-white hover:text-[#171311] border border-white/20 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer"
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
              className="relative max-w-[480px] w-full bg-[#FAF8F5] border border-black/10 rounded-[28px] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.5)] my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedOfferPreview(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#ECE7DF] text-[#171311] hover:bg-[#E85D2A] hover:text-white flex items-center justify-center cursor-pointer transition z-10"
                aria-label="Close offer modal"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mb-3 pr-10">
                <span className="inline-block text-[11px] font-extrabold text-[#E85D2A] tracking-[0.1em] uppercase mb-1">
                  {selectedOfferPreview.badge || "WEEKDAY EXCLUSIVE"}
                </span>
                <h3 className="font-serif text-[1.4rem] font-bold text-[#171311] leading-snug">
                  {selectedOfferPreview.title}
                </h3>
              </div>

              <div className="rounded-[20px] overflow-hidden bg-[#ECE7DF] border border-black/10 shadow-sm mb-4 max-h-[50vh] flex items-center justify-center">
                <img
                  src={selectedOfferPreview.image}
                  alt={selectedOfferPreview.title}
                  className="max-h-[50vh] w-auto max-w-full object-contain block"
                />
              </div>

              <p className="text-[0.84rem] text-[#4E453F] leading-relaxed mb-5">
                {selectedOfferPreview.description}
              </p>

              <div className="flex flex-col gap-3">
                <a
                  href={getWhatsAppOfferUrl(selectedOfferPreview.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-[#1E7F5C] hover:bg-[#176649] text-white py-3.5 px-6 rounded-full text-[0.95rem] font-bold transition shadow-md"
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
