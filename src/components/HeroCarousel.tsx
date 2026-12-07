"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, Coffee, Sparkles } from "lucide-react";

function AnimatedStat({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const dur = 1000;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      setVal(Math.round(target * eased));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <>
      {val}
      {suffix}
    </>
  );
}

interface HeroCarouselProps {
  totalItemCount: number;
  categoryCount: number;
  onOrderOnline: () => void;
  onExploreMenu: () => void;
}

export default function HeroCarousel({
  totalItemCount,
  categoryCount,
  onOrderOnline,
  onExploreMenu,
}: HeroCarouselProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="hero-badge-shell mb-10 sm:mb-14"
      id="mx-hero"
      aria-label="Welcome to Café 7"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
        {/* LEFT COLUMN: General Café Ambiance Photography inside Champagne-Gold Frame */}
        <div className="relative bg-[#F3E7D2]/70 p-4 sm:p-6 flex flex-col justify-between min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] overflow-hidden">
          <div className="relative flex-1 rounded-[22px] overflow-hidden border-2 border-[#CFAD7C] shadow-[0_14px_34px_rgba(154,92,8,0.14)]">
            <motion.img
              initial={{ scale: 1.07 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              src="/images/cafe7-general-hero.webp"
              alt="Café 7 Cozy Espresso & Gourmet Kitchen Interior"
              className="w-full h-full object-cover min-h-[250px] sm:min-h-[340px]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2A1D0D]/80 via-transparent to-[#2A1D0D]/20" />

            {/* Top Left Official Emblem Tag */}
            <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 bg-[#FCF7EC]/95 backdrop-blur-md border border-[#CFAD7C] px-3.5 py-1.5 rounded-full shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#9A5C08]" />
              <span className="text-[10px] sm:text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#9A5C08]">
                CAFÉ 7 • CHENNAI
              </span>
            </div>

            {/* Bottom Floating Badge Caption */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-3 flex-wrap">
              <div className="inline-flex items-center gap-2.5 bg-[#FCF7EC]/95 backdrop-blur-md border border-[#CFAD7C] px-4 py-2 rounded-2xl shadow-sm">
                <Coffee className="w-4 h-4 text-[#9A5C08] shrink-0" />
                <div>
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#9A5C08]">
                    DINE-IN • TAKEAWAY • DELIVERY
                  </span>
                  <strong className="text-xs sm:text-sm font-bold text-[#2A1D0D]">
                    Burgers • Loaded Fries • Coffee • Desserts
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Ivory Cream & Bronze-Gold Intro + Primary Explore Menu Redirect */}
        <div className="p-6 sm:p-10 lg:p-12 flex flex-col justify-between bg-[#FDFBF6]">
          <div>
            <span className="section-tag">
              Velan Nagar • Valasaravakkam
            </span>

            <h1 className="font-serif text-3xl sm:text-[2.75rem] lg:text-[3.1rem] font-extrabold text-[#2A1D0D] leading-[1.08] tracking-[-0.025em] mb-4">
              Signature Brews,{" "}
              <em className="not-italic text-[#9A5C08]">Craft Burgers</em> &amp; Sweet Moments
            </h1>

            <p className="text-sm sm:text-base text-[#4E391F] leading-relaxed max-w-[510px] mb-7">
              Step into a cozy neighborhood café built around freshly toasted brioche, crispy golden platters, barista-pulled espresso, and handcrafted desserts made fresh on order.
            </p>

            {/* Primary Explore the Menu Redirect CTA + Order Bag */}
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 mb-7">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                onClick={onExploreMenu}
                className="btn-editorial-primary justify-center w-full sm:w-auto"
              >
                <span>Explore the Menu</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOrderOnline}
                className="btn-editorial-secondary justify-center w-full sm:w-auto"
              >
                <span>Your Order Bag</span>
              </motion.button>
            </div>

            {/* Delivery Partners */}
            <div className="flex flex-wrap items-center gap-2 mb-7">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#725738] mr-1">
                Order Online:
              </span>
              <a
                href="https://www.swiggy.com/city/chennai/cafe-7-porur-rest1425555"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF5ED] hover:bg-[#FC8019] text-[#FC8019] hover:text-white border border-[#FED7AA] hover:border-[#FC8019] text-xs font-bold transition"
              >
                <span>Swiggy</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://www.zomato.com/chennai/cafe-7-valasaravakkam/order"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFF1F2] hover:bg-[#E23744] text-[#E23744] hover:text-white border border-[#FECDD3] hover:border-[#E23744] text-xs font-bold transition"
              >
                <span>Zomato</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-3 pt-5 border-t border-[#CFAD7C]/50">
            <div className="bg-[#FCF7EC] border border-[#CFAD7C] rounded-2xl p-3 sm:p-3.5 text-center sm:text-left">
              <strong className="font-serif text-lg sm:text-2xl font-extrabold text-[#2A1D0D] leading-none block">
                <AnimatedStat target={totalItemCount} suffix="+" />
              </strong>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#9A5C08] mt-1 block">
                Menu Creations
              </span>
            </div>
            <div className="bg-[#FCF7EC] border border-[#CFAD7C] rounded-2xl p-3 sm:p-3.5 text-center sm:text-left">
              <strong className="font-serif text-lg sm:text-2xl font-extrabold text-[#9A5C08] leading-none block">
                <AnimatedStat target={categoryCount} />
              </strong>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2A1D0D] mt-1 block">
                Menu Sections
              </span>
            </div>
            <div className="bg-[#9A5C08] border border-[#9A5C08] rounded-2xl p-3 sm:p-3.5 text-center sm:text-left">
              <strong className="font-serif text-lg sm:text-2xl font-extrabold text-[#FCF7EC] leading-none block">
                <AnimatedStat target={100} suffix="%" />
              </strong>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#F3E7D2] mt-1 block">
                Made Fresh
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
