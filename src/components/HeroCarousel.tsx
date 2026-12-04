"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Sparkles } from "lucide-react";

interface HeroSlide {
  word: string;
  tag: string;
  headingStart: string;
  headingEmphasis: string;
  image: string;
  alt: string;
  dishName: string;
  copy: string;
  glow: string;
}

const SLIDES: HeroSlide[] = [
  {
    word: "Coffee",
    tag: "BARISTA POUR #01",
    headingStart: "Slow-Pulled Espresso &",
    headingEmphasis: "Silky Cold Brews",
    image: "/images/items/spanish-velvet-ice-latte.webp",
    alt: "Spanish Velvet Iced Latte",
    dishName: "Spanish Velvet",
    copy: "Rich double-shot espresso, chilled condensed milk, and velvety foam — brewed fresh every single cup.",
    glow: "rgba(232, 93, 42, 0.35)",
  },
  {
    word: "Burgers",
    tag: "KITCHEN PICK #02",
    headingStart: "Toasted Brioche &",
    headingEmphasis: "Golden Crispy Crunch",
    image: "/images/items/classic-big-crunch-burger.webp",
    alt: "Classic Big Crunch Burger",
    dishName: "Classic Big Crunch",
    copy: "Hand-breaded juicy chicken fillets layered with crisp greens and signature smoky sauces on warm brioche.",
    glow: "rgba(245, 158, 11, 0.32)",
  },
  {
    word: "Shakes",
    tag: "COLD BLEND #03",
    headingStart: "Velvet Cream &",
    headingEmphasis: "Real-Fruit Shakes",
    image: "/images/items/strawberry-bliss-shake.webp",
    alt: "Strawberry Bliss Milkshake",
    dishName: "Strawberry Bliss",
    copy: "Thick-spun milkshakes whirred with real strawberry crush and chilled ice cream for the ultimate sweet finish.",
    glow: "rgba(244, 63, 94, 0.32)",
  },
  {
    word: "Mojitos",
    tag: "FIZZ & MINT #04",
    headingStart: "Crushed Mint &",
    headingEmphasis: "Sparkling Coolers",
    image: "/images/items/blue-lagoon-mojito.webp",
    alt: "Blue Lagoon Mojito",
    dishName: "Blue Lagoon",
    copy: "Garden mint leaves, zesty lime, and sparkling fizz muddled fresh to cool down warm Chennai afternoons.",
    glow: "rgba(14, 165, 233, 0.32)",
  },
];

function AnimatedStat({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const dur = 1100;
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
  onOrderOnline: () => void;
  onExploreMenu: () => void;
}

export default function HeroCarousel({
  totalItemCount,
  onOrderOnline,
  onExploreMenu,
}: HeroCarouselProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback(
    (nextRaw: number, dirHint?: number) => {
      const target = (nextRaw + SLIDES.length) % SLIDES.length;
      if (target === currentIdx) return;
      const computedDir = dirHint ?? (nextRaw > currentIdx ? 1 : -1);
      setDirection(computedDir);
      setCurrentIdx(target);
    },
    [currentIdx]
  );

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentIdx((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const current = SLIDES[currentIdx];

  const textVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      y: dir > 0 ? 22 : -22,
      filter: "blur(4px)",
    }),
    center: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
    },
    exit: (dir: number) => ({
      opacity: 0,
      y: dir > 0 ? -22 : 22,
      filter: "blur(4px)",
    }),
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="hero-bento-shell"
      id="mx-hero"
      aria-label="Café 7 Featured Dishes"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
        {/* LEFT COLUMN: 3D Stacked Spotlight Deck + Live Mini Thumbnail Dock */}
        <div className="hero-dark-stage">
          {/* Mood-shifting radial ambient orb behind card stack */}
          <motion.div
            animate={{
              scale: [1, 1.15, 1],
              backgroundColor: current.glow,
            }}
            transition={{
              scale: { duration: 5, repeat: Infinity, ease: "easeInOut" },
              backgroundColor: { duration: 0.7 },
            }}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-3xl opacity-75"
          />

          {/* Top Metadata Row */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <motion.span
              key={current.tag}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.12em] uppercase text-[#FF9D76]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{current.tag}</span>
            </motion.span>

            <div className="flex items-center gap-1.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => goTo(currentIdx - 1, -1)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-[#E85D2A] text-white flex items-center justify-center transition cursor-pointer"
                aria-label="Previous featured dish"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => goTo(currentIdx + 1, 1)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-[#E85D2A] text-white flex items-center justify-center transition cursor-pointer"
                aria-label="Next featured dish"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* 3D Interactive Stacked Perspective Card Deck */}
          <div className="relative z-10 h-[270px] sm:h-[320px] flex items-center justify-center my-1">
            {SLIDES.map((slide, idx) => {
              const offset = (idx - currentIdx + SLIDES.length) % SLIDES.length;
              const isFront = offset === 0;

              let targetX = 0;
              let targetY = 0;
              let targetRotate = 0;
              let targetScale = 1;
              let targetOpacity = 1;
              let zIndex = 30;

              if (offset === 1) {
                targetX = 24;
                targetY = 8;
                targetRotate = 4.5;
                targetScale = 0.91;
                targetOpacity = 0.78;
                zIndex = 20;
              } else if (offset === 2) {
                targetX = 42;
                targetY = 16;
                targetRotate = 8.5;
                targetScale = 0.83;
                targetOpacity = 0.48;
                zIndex = 10;
              } else if (offset === 3) {
                targetX = -18;
                targetY = 10;
                targetRotate = -4;
                targetScale = 0.87;
                targetOpacity = 0.35;
                zIndex = 5;
              }

              return (
                <motion.div
                  key={slide.word}
                  onClick={() => !isFront && goTo(idx, 1)}
                  drag={isFront ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50) goTo(currentIdx + 1, 1);
                    else if (info.offset.x > 50) goTo(currentIdx - 1, -1);
                  }}
                  animate={{
                    x: targetX,
                    y: targetY,
                    rotate: targetRotate,
                    scale: targetScale,
                    opacity: targetOpacity,
                  }}
                  whileHover={isFront ? { scale: 1.015 } : { scale: targetScale + 0.02, opacity: 0.9 }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  style={{ zIndex }}
                  className={`absolute w-[78%] max-w-[300px] sm:max-w-[325px] h-[250px] sm:h-[295px] rounded-[26px] bg-white border border-black/10 shadow-[0_22px_50px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col select-none ${
                    isFront ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                  }`}
                >
                  {/* Dish Image Stage */}
                  <div className="relative flex-1 bg-white p-3 flex items-center justify-center overflow-hidden">
                    <motion.img
                      animate={isFront ? { y: [0, -5, 0] } : { y: 0 }}
                      transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                      src={slide.image}
                      alt={slide.alt}
                      draggable={false}
                      className="w-full h-full object-contain pointer-events-none"
                    />
                  </div>

                  {/* Frosted Obsidian Card Footer */}
                  <div className="px-4 py-2.5 bg-[#1C1714] text-white flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#FF9D76]">
                        {slide.word}
                      </span>
                      <strong className="font-serif text-sm font-bold text-white truncate block">
                        {slide.dishName}
                      </strong>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-white/90 shrink-0">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Auto-advance hairline along card bottom */}
                  {isFront && !isPaused && (
                    <motion.div
                      key={currentIdx}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 4.5, ease: "linear" }}
                      style={{ transformOrigin: "left" }}
                      className="h-[3px] w-full bg-[#E85D2A]"
                    />
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Bottom Interactive Mini Thumbnail Dock */}
          <div className="relative z-10 grid grid-cols-4 gap-2 pt-1" role="tablist" aria-label="Featured Categories">
            {SLIDES.map((s, idx) => {
              const isActive = idx === currentIdx;
              return (
                <button
                  key={s.word}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goTo(idx, idx > currentIdx ? 1 : -1)}
                  className={`relative rounded-2xl p-1.5 sm:p-2 flex flex-col items-center gap-1 transition cursor-pointer border ${
                    isActive
                      ? "bg-white/15 border-[#E85D2A] text-white shadow-[0_4px_14px_rgba(232,93,42,0.3)]"
                      : "bg-white/5 border-white/10 text-[#B8AEA4] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-white p-1 overflow-hidden flex items-center justify-center">
                    <img
                      src={s.image}
                      alt={s.word}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold tracking-wide truncate max-w-full">
                    {s.word}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Crisp Editorial Copy & Actions */}
        <div className="p-6 sm:p-10 lg:p-12 flex flex-col justify-between bg-white">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECE7DF] text-[#171311] text-[11px] font-extrabold tracking-[0.12em] uppercase mb-5">
              <span className="w-2 h-2 rounded-full bg-[#1E7F5C]" />
              <span>Valasaravakkam • Chennai</span>
            </div>

            {/* Animated Kinetic Headline & Description */}
            <div className="overflow-hidden min-h-[185px] sm:min-h-[210px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={current.word}
                  custom={direction}
                  variants={textVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="font-serif text-3xl sm:text-[2.75rem] lg:text-[3.15rem] font-extrabold text-[#171311] leading-[1.08] tracking-[-0.025em] mb-4">
                    {current.headingStart}{" "}
                    <em className="not-italic text-[#E85D2A]">{current.headingEmphasis}</em>
                  </h1>

                  <p className="text-sm sm:text-base text-[#4E453F] leading-relaxed max-w-[500px] mb-6">
                    {current.copy}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 mb-7">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.97 }}
                onClick={onExploreMenu}
                className="btn-editorial-primary justify-center w-full sm:w-auto"
              >
                <span>Browse All Dishes</span>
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

            {/* Delivery Partners Quick Strip */}
            <div className="flex flex-wrap items-center gap-2 mb-7">
              <span className="text-xs font-bold uppercase tracking-wider text-[#786D65] mr-1">
                Delivery via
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

          {/* Metrics Bento Row */}
          <div className="grid grid-cols-3 gap-3 pt-5 border-t border-black/8">
            <div className="bg-[#F6F4F0] rounded-2xl p-3 sm:p-3.5 text-center sm:text-left">
              <strong className="font-serif text-lg sm:text-2xl font-extrabold text-[#171311] leading-none block">
                <AnimatedStat target={totalItemCount} suffix="+" />
              </strong>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#6E635C] mt-1 block">
                Crafted Dishes
              </span>
            </div>
            <div className="bg-[#F6F4F0] rounded-2xl p-3 sm:p-3.5 text-center sm:text-left">
              <strong className="font-serif text-lg sm:text-2xl font-extrabold text-[#E85D2A] leading-none block">
                <AnimatedStat target={14} />
              </strong>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#6E635C] mt-1 block">
                Menu Sections
              </span>
            </div>
            <div className="bg-[#F6F4F0] rounded-2xl p-3 sm:p-3.5 text-center sm:text-left">
              <strong className="font-serif text-lg sm:text-2xl font-extrabold text-[#1E7F5C] leading-none block">
                <AnimatedStat target={100} suffix="%" />
              </strong>
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#6E635C] mt-1 block">
                Cooked Fresh
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
