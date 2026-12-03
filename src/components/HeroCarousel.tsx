"use client";

import React, { useState, useEffect, useCallback } from "react";

interface HeroSlide {
  word: string;
  headingStart: string;
  headingEmphasis: string;
  image: string;
  alt: string;
  dishName: string;
  copy: string;
}

const SLIDES: HeroSlide[] = [
  {
    word: "Coffee",
    headingStart: "Specialty Coffee &",
    headingEmphasis: "Artisanal Brews",
    image: "/images/items/spanish-velvet-ice-latte.webp",
    alt: "Spanish Velvet Iced Latte",
    dishName: "Spanish Velvet",
    copy: "Barista-pulled espresso, velvety milk and slow-stirred syrups — hot or iced, every cup made to order.",
  },
  {
    word: "Burgers",
    headingStart: "Gourmet Brioche &",
    headingEmphasis: "Crispy Crunch",
    image: "/images/items/classic-big-crunch-burger.webp",
    alt: "Classic Big Crunch Burger",
    dishName: "Classic Big Crunch",
    copy: "Hand-breaded fillets, toasted brioche and house sauces — freshly crafted on order in Valasaravakkam, Chennai.",
  },
  {
    word: "Shakes",
    headingStart: "Thick Shakes &",
    headingEmphasis: "Cold Indulgences",
    image: "/images/items/strawberry-bliss-shake.webp",
    alt: "Strawberry Bliss Milkshake",
    dishName: "Strawberry Bliss",
    copy: "Thick, creamy and blended with real fruit and chocolate — the cold treat after your crunch.",
  },
  {
    word: "Mojitos",
    headingStart: "Sparkling Coolers &",
    headingEmphasis: "Zesty Mojitos",
    image: "/images/items/blue-lagoon-mojito.webp",
    alt: "Blue Lagoon Mojito",
    dishName: "Blue Lagoon",
    copy: "Fresh mint, citrus and fizz muddled to order — bright, zesty and ice-cold refreshers.",
  },
];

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
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const goTo = useCallback((idx: number) => {
    setCurrentIdx((idx + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const current = SLIDES[currentIdx];

  return (
    <section
      className="hero-simple-card"
      id="mx-hero"
      aria-label="Café 7 Featured Dishes"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 50) {
          goTo(currentIdx + (dx < 0 ? 1 : -1));
        }
        setTouchStartX(null);
      }}
    >
      <div className="hero-simple-grid">
        {/* Left Info Column */}
        <div className="hero-simple-content">
          {/* Category Chips Row */}
          <div className="hero-chip-row" role="tablist" aria-label="Featured Categories">
            {SLIDES.map((s, idx) => {
              const isActive = idx === currentIdx;
              return (
                <button
                  key={s.word}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goTo(idx)}
                  className={`hero-chip ${isActive ? "active" : ""}`}
                >
                  {s.word}
                </button>
              );
            })}
          </div>

          <h1 className="hero-simple-heading">
            {current.headingStart} <em>{current.headingEmphasis}</em>
          </h1>

          <p className="hero-simple-copy">{current.copy}</p>

          {/* Featured Dish Signature Pick Pill */}
          <div className="hero-simple-dish-badge">
            <span className="dish-badge-label">SIGNATURE PICK</span>
            <strong className="dish-badge-name">{current.dishName}</strong>
          </div>

          {/* Action CTAs */}
          <div className="grid grid-cols-2 sm:flex sm:flex-row sm:items-center gap-2.5 sm:gap-4 mb-6 sm:mb-8">
            <button
              type="button"
              onClick={onOrderOnline}
              className="btn-editorial-primary justify-center w-full sm:w-auto"
            >
              <span>Order Online</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
            <a
              href="/menu"
              onClick={(e) => {
                e.preventDefault();
                onExploreMenu();
              }}
              className="btn-editorial-secondary justify-center w-full sm:w-auto"
            >
              <span>Explore Menu</span>
            </a>
          </div>

          {/* Metrics Summary */}
          <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-6 pt-4 sm:pt-6 border-t border-[rgba(169,116,28,0.12)]">
            <div className="flex flex-col items-center sm:items-start">
              <strong className="font-serif text-lg sm:text-[1.45rem] font-extrabold text-[#9A6B14] leading-none">
                {totalItemCount}+
              </strong>
              <span className="text-[10px] sm:text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[#9A6B14] mt-1">
                Menu items
              </span>
            </div>
            <div className="w-[1px] h-7 bg-[rgba(169,116,28,0.12)]" />
            <div className="flex flex-col items-center sm:items-start">
              <strong className="font-serif text-lg sm:text-[1.45rem] font-extrabold text-[#9A6B14] leading-none">
                14
              </strong>
              <span className="text-[10px] sm:text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[#9A6B14] mt-1">
                Categories
              </span>
            </div>
            <div className="w-[1px] h-7 bg-[rgba(169,116,28,0.12)]" />
            <div className="flex flex-col items-center sm:items-start">
              <strong className="font-serif text-lg sm:text-[1.45rem] font-extrabold text-[#9A6B14] leading-none">
                100%
              </strong>
              <span className="text-[10px] sm:text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[#9A6B14] mt-1">
                Made fresh
              </span>
            </div>
          </div>
        </div>

        {/* Right Visual Column: Featured Dish Media Stage */}
        <div className="hero-simple-visual flex justify-center items-center relative">
          <div className="hero-img-frame">
            <div
              className="hero-track"
              style={{ transform: `translateX(-${currentIdx * 100}%)` }}
            >
              {SLIDES.map((s) => (
                <div key={s.word} className="hero-slide">
                  <img className="hs-fg" src={s.image} alt={s.alt} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
