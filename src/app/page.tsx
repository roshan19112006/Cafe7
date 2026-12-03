"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MENU_CATEGORIES } from "@/data/menu";
import { Offer, deleteOfferFromServer } from "@/data/offers";
import { useCart } from "@/context/CartContext";
import HeroCarousel from "@/components/HeroCarousel";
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
} from "lucide-react";

const WEEKDAY_FALLBACK_OFFER: Offer = {
  id: "weekday-collection-default",
  title: "The CAFE 7 Weekday Collection",
  badge: "WEEKDAY EXCLUSIVE",
  validTill: "Monday to Friday • 10:00 AM - 5:00 PM",
  description:
    "Enjoy our exclusive weekday selection at Café 7, featuring specially priced Burger Combos, Shawarma Wraps and Kids' Meals. Available Monday to Friday, from 9:00 AM to 5:00 PM only.",
  image: "/images/weekday-collection.jpg",
  createdAt: "",
};

export default function Home() {
  const router = useRouter();
  const { setIsCartOpen, offers, refreshOffers, isAdminLoggedIn } = useCart();

  const [activeOfferIndex, setActiveOfferIndex] = useState<number>(0);
  const [selectedOfferPreview, setSelectedOfferPreview] = useState<Offer | null>(null);
  const [isOfferPaused, setIsOfferPaused] = useState<boolean>(false);
  const [isMapOpen, setIsMapOpen] = useState<boolean>(false);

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
    const text = `Hi Café 7, I would like to claim the ${offerTitle} offer.`;
    return `https://wa.me/917200699989?text=${encodeURIComponent(text)}`;
  };

  const activeOfferList = offers.length > 0 ? offers : [WEEKDAY_FALLBACK_OFFER];
  const currentOffer = activeOfferList[activeOfferIndex % activeOfferList.length];

  return (
    <>
      {/* 1. Featured Hero Carousel */}
      <HeroCarousel
        totalItemCount={totalItemCount}
        onOrderOnline={() => setIsCartOpen(true)}
        onExploreMenu={() => router.push("/menu")}
      />

      {/* 2. Signature Plates & Live Offer Showcase */}
      <section id="offers" className="scroll-mt-24 mb-12 sm:mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-6 sm:gap-8 lg:gap-10 items-center">
          {/* Left Info Column */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2.5 flex-wrap mb-2.5">
              <span className="editorial-index-tag">OFFICIAL 2026 MENU</span>
              <span className="live-offer-badge">
                <span className="live-dot animate-pulse" />
                {activeOfferList.length}{" "}
                {activeOfferList.length === 1 ? "OFFER LIVE" : "OFFERS LIVE"}
              </span>
            </div>

            <h2 className="font-serif text-2xl sm:text-[2.25rem] font-bold text-[#9A6B14] leading-[1.15] mb-3">
              Signature Plates &amp; <em className="not-italic text-[#D48006]">Pours</em>
            </h2>

            <p className="text-sm sm:text-[0.95rem] text-[#111111] leading-relaxed max-w-[520px] mb-4 sm:mb-5">
              Every dish on our menu is freshly prepared with verified prices and high-resolution photography straight from our kitchen and barista bar.
            </p>

            <div>
              <button
                type="button"
                onClick={() => router.push("/menu")}
                className="btn-editorial-secondary py-2.5 px-5 text-xs sm:text-sm w-full sm:w-auto justify-center"
              >
                <span>Browse Full Menu ({totalItemCount} Dishes)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Offer Card */}
          <div
            onMouseEnter={() => setIsOfferPaused(true)}
            onMouseLeave={() => setIsOfferPaused(false)}
            className="flex flex-col"
          >
            {activeOfferList.length > 1 && (
              <div className="flex items-center justify-between mb-2.5 px-1">
                <span className="text-xs font-bold text-[#9A6B14]">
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
                    className="p-1.5 rounded-full bg-[#F3E6C4] border border-[#C9A24B] text-[#9A6B14] hover:bg-[#D48006] hover:text-white cursor-pointer transition"
                    aria-label="Previous offer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveOfferIndex((prev) => (prev + 1) % activeOfferList.length)
                    }
                    className="p-1.5 rounded-full bg-[#F3E6C4] border border-[#C9A24B] text-[#9A6B14] hover:bg-[#D48006] hover:text-white cursor-pointer transition"
                    aria-label="Next offer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {currentOffer && (
              <div className="weekday-offer-card">
                <div
                  onClick={() => setSelectedOfferPreview(currentOffer)}
                  className="relative rounded-[14px] overflow-hidden h-[200px] sm:h-auto sm:aspect-[4/5] cursor-pointer bg-[#FFF8E1] shadow-[0_4px_12px_rgba(169,116,28,0.12)] group"
                  title="Click to view full offer poster"
                >
                  <img
                    src={currentOffer.image}
                    alt={currentOffer.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 left-2 bg-[#E11D48] text-white text-[9px] font-extrabold tracking-[0.05em] px-2 py-1 rounded uppercase shadow-sm">
                    {currentOffer.badge || "WEEKDAY EXCLUSIVE"}
                  </span>
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                    <span className="bg-[#FFF1E6] text-[#9A6B14] text-[10px] sm:text-[11px] font-extrabold px-2 py-0.5 rounded uppercase tracking-[0.04em]">
                      SPECIAL OFFER
                    </span>
                    {currentOffer.validTill && (
                      <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-[#26221D] font-medium">
                        <Clock className="w-3.5 h-3.5 text-[#9A6B14]" />
                        <span>{currentOffer.validTill}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-lg sm:text-xl font-bold text-[#9A6B14] mb-1.5 leading-snug">
                    {currentOffer.title}
                  </h3>

                  <p className="text-xs sm:text-[0.85rem] text-[#111111] leading-relaxed mb-4 line-clamp-3">
                    {currentOffer.description}
                  </p>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <a
                      href={getWhatsAppOfferUrl(currentOffer.title)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-[#059669] hover:bg-[#047857] text-white px-4 py-2.5 rounded-full text-xs sm:text-[0.85rem] font-bold transition shadow-[0_4px_12px_rgba(5,150,105,0.25)] whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Claim on WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setSelectedOfferPreview(currentOffer)}
                      className="inline-flex items-center justify-center gap-1.5 bg-[#F3E6C4] hover:bg-[#D48006] text-[#9A6B14] hover:text-white border-[1.5px] border-[#D8A858] hover:border-[#D48006] px-4 py-2.5 rounded-full text-xs sm:text-[0.85rem] font-bold transition cursor-pointer shadow-[0_4px_12px_rgba(169,116,28,0.2)]"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View</span>
                    </button>

                    {isAdminLoggedIn &&
                      currentOffer.id !== "weekday-collection-default" && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteOfferFromServer(currentOffer.id);
                            refreshOffers();
                          }}
                          className="p-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 transition ml-auto cursor-pointer"
                          title="Delete this offer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. About Café 7 Highlight Section (The Kitchen Manifesto) */}
      <section
        id="about-section"
        className="scroll-mt-24 mb-12 sm:mb-20 grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-10 lg:gap-14 items-center"
      >
        <div className="manifesto-image-stage">
          <img
            src="/images/items/classic-big-crunch-burger.webp"
            alt="Café 7 Kitchen Craft"
            className="rounded-[20px] w-full object-contain max-h-[210px] sm:max-h-[350px] mx-auto drop-shadow-[0_12px_24px_rgba(27,42,30,0.12)]"
          />
        </div>

        <div>
          <span className="section-tag">The Kitchen Manifesto</span>
          <h2 className="font-serif text-2xl sm:text-[2.75rem] font-bold text-[#9A6B14] leading-[1.15] mb-3.5 sm:mb-4">
            Freshly Crafted. Served with{" "}
            <em className="not-italic text-[#D48006]">Care</em>.
          </h2>
          <p className="text-sm sm:text-base text-[#111111] leading-[1.65] mb-4 sm:mb-5">
            Located in the heart of Valasaravakkam, Chennai, Café 7 is dedicated to bringing you gourmet comfort food prepared with integrity. We believe great food starts with authentic recipes, freshly baked brioche buns, tender meats, and real fruit purees.
          </p>
          <div className="manifesto-quote-card">
            <em className="font-serif text-base sm:text-[1.125rem] text-[#26221D] not-italic leading-[1.55] block">
              &ldquo;We believe that comfort food deserves the same dedication, attention to detail, and quality sourcing as fine dining.&rdquo;
            </em>
          </div>
          <div className="flex flex-col gap-2.5 sm:gap-3 mb-6 sm:mb-7">
            <div className="flex items-center gap-2.5 text-sm sm:text-[0.925rem] text-[#111111] font-medium">
              <span className="text-[#D48006] font-extrabold">✓</span>
              <span>100% Freshly prepared on order — never pre-cooked</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm sm:text-[0.925rem] text-[#111111] font-medium">
              <span className="text-[#D48006] font-extrabold">✓</span>
              <span>Signature house sauces &amp; artisanal brioche buns</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm sm:text-[0.925rem] text-[#111111] font-medium">
              <span className="text-[#D48006] font-extrabold">✓</span>
              <span>Strict hygienic food handling &amp; spotless kitchen standards</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => router.push("/menu")}
            className="btn-editorial-primary py-3 px-6 inline-flex w-full sm:w-auto justify-center"
          >
            <span>Explore Our {totalItemCount} Menu Dishes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4. Signature Combos Section */}
      <section id="home-combos-section" className="mb-12 sm:mb-20">
        <div className="flex items-end justify-between border-b border-[rgba(169,116,28,0.12)] pb-3 mb-6 sm:mb-8 gap-3 flex-wrap">
          <div>
            <h2 className="font-serif text-2xl sm:text-[2.2rem] font-bold text-[#9A6B14] mb-1 leading-tight">
              Combos
            </h2>
            <p className="text-xs sm:text-[0.88rem] text-[#111111] m-0">
              Value combos available exclusively when you order any burger or wrap
            </p>
          </div>
          <span className="category-header-count">3 items</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {[
            {
              name: "Fries + Any Soft Drink",
              badge: "COMBO VALUE",
              img: "/images/items/combo-fries-soft-drink-v2.webp",
              desc: "Golden crispy fries paired with your choice of chilled soft drink. Available with burger or wrap.",
            },
            {
              name: "Fries + Any Refreshers",
              badge: "BEST PAIRING",
              img: "/images/items/combo-fries-refreshers.png",
              desc: "Golden crispy fries paired with any artisanal sparkling refresher. Available with burger or wrap.",
            },
            {
              name: "Fries + Lemonade",
              badge: "THIRST QUENCHER",
              img: "/images/items/combo-fries-lemonade.png",
              desc: "Golden crispy fries paired with a chilled zesty lemonade. Available with burger or wrap.",
            },
          ].map((combo) => (
            <div key={combo.name} className="combo-showcase-card">
              <div className="relative rounded-[20px] overflow-hidden aspect-[4/3] mb-4 bg-[#FBF6EA]">
                <span className="dietary-tag veg absolute top-3 left-3 z-10" title="Vegetarian" />
                <span className="absolute top-3 right-3 z-10 bg-[#F3E6C4] border border-[rgba(216,168,88,0.3)] text-[#9A6B14] text-[10px] font-extrabold px-2.5 py-1 rounded-[6px] tracking-[0.05em] uppercase shadow-md">
                  {combo.badge}
                </span>
                <img
                  src={combo.img}
                  alt={combo.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="flex flex-col flex-1">
                <h3 className="font-serif text-xl font-bold text-[#9A6B14] mb-1.5">
                  {combo.name}
                </h3>
                <p className="text-[0.85rem] text-[#111111] leading-relaxed mb-5 flex-1">
                  {combo.desc}
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/menu?category=burgers")}
                  className="w-full py-3 px-4 rounded-full bg-[#F3E6C4] hover:bg-[#D48006] text-[#9A6B14] hover:text-white border border-[rgba(216,168,88,0.25)] hover:border-[#D48006] text-[0.825rem] font-bold transition shadow-xs hover:shadow-[0_4px_12px_rgba(212,128,6,0.35)] cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Order with any Burger or Wrap →</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Location & Quick Contact Block */}
      <section id="contact-section" className="scroll-mt-28">
        <div className="location-contact-section">
          <div>
            <div className="flex items-center flex-wrap gap-2.5 mb-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#FFF8E1] border border-[rgba(22,163,74,0.25)] text-[#16A34A] rounded-full text-xs font-bold shadow-[0_2px_8px_rgba(169,116,28,0.06)]">
                <span className="beacon-dot" />
                <span>Open Today for Dine-in &amp; Delivery</span>
              </div>
              <span className="inline-flex items-center text-xs font-extrabold uppercase tracking-[0.14em] bg-[#F4EAD2] text-[#9A6B14] border border-[rgba(169,116,28,0.25)] px-3.5 py-1.5 rounded-full">
                Find Us in Chennai
              </span>
            </div>

            <h3 className="font-serif text-2xl sm:text-[2rem] text-[#9A6B14] mt-2 mb-3 tracking-[-0.01em] leading-tight">
              Visit Our <em className="not-italic text-[#D48006]">Neighborhood Café</em>
            </h3>

            <p className="text-sm sm:text-[0.95rem] text-[#111111] leading-[1.6] mb-5 sm:mb-7">
              <strong className="text-[#9A6B14]">Address:</strong> 74, Radha Ave Main Rd, Velan Nagar, Valasaravakkam, Chennai, Tamil Nadu 600087, India.
            </p>

            <div className="grid grid-cols-1 sm:flex gap-2.5 sm:gap-4">
              <a href="tel:+917200699989" className="btn-editorial-primary py-3 px-5 justify-center">
                <Phone className="w-4 h-4" />
                <span>Call +91 72006 99989</span>
              </a>
              <button
                type="button"
                onClick={() => setIsMapOpen((prev) => !prev)}
                className="btn-editorial-secondary py-3 px-5 justify-center"
              >
                <span>{isMapOpen ? "Hide Map" : "View Map & Hours"}</span>
              </button>
            </div>
          </div>

          <div className="bg-[#FBF6EA] rounded-[18px] sm:rounded-[20px] p-5 sm:p-7 border border-[rgba(169,116,28,0.12)] text-center shadow-[0_4px_16px_rgba(169,116,28,0.06)]">
            <div className="font-serif text-lg sm:text-[1.35rem] font-bold text-[#9A6B14] mb-2 sm:mb-3">
              Opening Hours
            </div>
            <div className="text-xs sm:text-sm text-[#111111] mb-4 sm:mb-5">
              All days: <strong className="text-[#9A6B14]">10:00 AM – 10:00 PM</strong>
            </div>
            <span className="inline-block bg-[#059669] text-white text-[10px] font-extrabold uppercase tracking-[0.08em] px-3.5 py-1.5 rounded-full shadow-xs">
              Dine-in • Takeaway • Delivery
            </span>
          </div>
        </div>

        {/* Expandable Map Embed */}
        {isMapOpen && (
          <div className="-mt-8 mb-16 overflow-hidden rounded-[28px] border border-[rgba(169,116,28,0.22)] bg-white p-2.5 shadow-[0_10px_30px_rgba(169,116,28,0.12)] animate-in fade-in duration-200">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[rgba(169,116,28,0.1)]">
              <span className="font-serif font-bold text-[#9A6B14]">
                Café 7 — Valasaravakkam, Chennai
              </span>
              <a
                href="https://maps.app.goo.gl/2rdQ6sEXDj48jW5s9"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-[#D48006] hover:underline flex items-center gap-1"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <iframe
              src="https://www.google.com/maps?q=74,%20Radha%20Ave%20Main%20Rd,%20Velan%20Nagar,%20Valasaravakkam,%20Chennai,%20Tamil%20Nadu%20600087&output=embed"
              title="Café 7 location"
              className="h-[360px] w-full rounded-[20px] border-0 mt-2"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        )}
      </section>

      {/* Offer Poster Lightbox Modal */}
      {selectedOfferPreview && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(236,224,200,0.82)] backdrop-blur-md p-4 overflow-y-auto"
          onClick={() => setSelectedOfferPreview(null)}
        >
          <div
            className="relative max-w-[480px] w-full bg-white rounded-[28px] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedOfferPreview(null)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F3E6C4] border border-[rgba(216,168,88,0.3)] text-[#9A6B14] hover:bg-[#D48006] hover:text-white flex items-center justify-center cursor-pointer transition z-10"
              aria-label="Close offer modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-3 pr-10">
              <span className="inline-block text-[11px] font-extrabold text-[#9A6B14] tracking-[0.08em] uppercase mb-1">
                {selectedOfferPreview.badge || "WEEKDAY EXCLUSIVE"}
              </span>
              <h3 className="font-serif text-[1.35rem] font-bold text-[#9A6B14] leading-snug">
                {selectedOfferPreview.title}
              </h3>
            </div>

            <div className="rounded-[20px] overflow-hidden bg-[#F3E6C4] outline-1 outline-[#C9A24B] shadow-[0_8px_24px_rgba(47,38,34,0.15)] mb-4 max-h-[50vh] flex items-center justify-center">
              <img
                src={selectedOfferPreview.image}
                alt={selectedOfferPreview.title}
                className="max-h-[50vh] w-auto max-w-full object-contain block"
              />
            </div>

            <p className="text-[0.825rem] text-[#111111] leading-relaxed mb-5">
              {selectedOfferPreview.description}
            </p>

            <a
              href={getWhatsAppOfferUrl(selectedOfferPreview.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full bg-[#059669] hover:bg-[#047857] text-white py-3.5 px-6 rounded-full text-[0.95rem] font-bold transition shadow-[0_4px_14px_rgba(5,150,105,0.3)]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Claim Offer on WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
