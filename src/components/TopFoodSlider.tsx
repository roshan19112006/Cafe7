"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles, Plus } from "lucide-react";
import { MenuItem } from "@/data/menu";
import { useCart } from "@/context/CartContext";

interface FeaturedFoodSlide {
  itemId: string;
  categoryId: string;
  tag: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
}

const DEFAULT_FOUR_SLIDES: FeaturedFoodSlide[] = [
  {
    itemId: "cb-1",
    categoryId: "chicken-crunch-burgers",
    tag: "SIGNATURE BURGER",
    title: "Classic Big Crunch Burger",
    subtitle: "Golden fried crispy chicken breast patty, crisp lettuce & house mayo on toasted brioche.",
    price: 259,
    image: "/images/items/classic-big-crunch-burger.webp",
  },
  {
    itemId: "lf-2",
    categoryId: "loaded-fries",
    tag: "LOADED PLATTER",
    title: "Battlefield Loaded Fries",
    subtitle: "Crisp golden fries layered with seasoned chicken, melted cheddar & signature Café 7 drizzle.",
    price: 279,
    image: "/images/items/battlefield-loaded-fries.webp",
  },
  {
    itemId: "wr-1",
    categoryId: "wraps",
    tag: "ARTISAN WRAP",
    title: "Persian Roast Shawarma Wrap",
    subtitle: "Slow-roasted marinated chicken strips, crisp pickles, fries & authentic garlic toum.",
    price: 229,
    image: "/images/items/persian-shawarma-wrap.webp",
  },
  {
    itemId: "bs-1",
    categoryId: "brownie-sundaes",
    tag: "DESSERT FAVORITE",
    title: "Warm Brownie Sundae",
    subtitle: "Warm fudgy chocolate brownie crowned with vanilla ice cream, chocolate sauce & choco chips.",
    price: 149,
    image: "/images/items/dessert-brownie-sundae.webp",
  },
];

interface TopFoodSliderProps {
  onBrowseCategory: (catId: string) => void;
  onExploreMenu: () => void;
}

export default function TopFoodSlider({
  onBrowseCategory,
  onExploreMenu,
}: TopFoodSliderProps) {
  const { menuCategories, addToCart } = useCart();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = useMemo(() => {
    const itemMap = new Map<string, MenuItem>();
    for (const cat of menuCategories) {
      for (const item of cat.items) {
        itemMap.set(item.id, item);
      }
    }
    return DEFAULT_FOUR_SLIDES.map((s) => {
      const live = itemMap.get(s.itemId);
      if (!live) return s;
      return {
        ...s,
        title: live.name,
        subtitle: live.description || s.subtitle,
        price: live.price,
        image: live.image || s.image,
        categoryId: live.category || s.categoryId,
      };
    });
  }, [menuCategories]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const current = slides[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handleQuickAdd = () => {
    addToCart({
      id: current.itemId,
      name: current.title,
      category: current.categoryId,
      price: current.price,
      isVeg: current.categoryId === "brownie-sundaes",
      image: current.image,
      description: current.subtitle,
    });
  };

  return (
    <motion.section
      id="top-food-slider"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured Café 7 Kitchen Creations"
      className="mb-8 sm:mb-12 rounded-[28px] bg-[#FCF7EC] border-2 border-[#CFAD7C] outline-1 outline-[#9A5C08]/15 -outline-offset-8 shadow-[0_20px_50px_rgba(154,92,8,0.1)] overflow-hidden"
    >
      {/* Top Cream & Bronze Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-8 py-3 bg-[#F3E7D2]/80 border-b border-[#CFAD7C]/70">
        <div className="inline-flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#9A5C08]" />
          <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#9A5C08]">
            Kitchen Favorites Showcase
          </span>
        </div>

        {/* 4 Slide Pill Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.itemId}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  isActive
                    ? "bg-[#9A5C08] text-white border-[#9A5C08] shadow-xs"
                    : "bg-[#FCF7EC] text-[#4E391F] border-[#CFAD7C]/70 hover:border-[#9A5C08] hover:text-[#9A5C08]"
                }`}
              >
                {slide.title.split(" ").slice(0, 2).join(" ")}
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-extrabold tracking-widest text-[#9A5C08] hidden sm:inline">
          0{activeIndex + 1} / 0{slides.length}
        </span>
      </div>

      {/* Main 4-Food Auto Slider Content */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] items-center">
        {/* Left: Crisp Studio Food Photo Deck */}
        <div className="relative p-4 sm:p-6 bg-[#F3E7D2]/50">
          <div className="relative h-[250px] sm:h-[320px] lg:h-[340px] w-full rounded-[22px] bg-white border border-[#CFAD7C] overflow-hidden flex items-center justify-center shadow-[0_12px_30px_rgba(154,92,8,0.1)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.itemId}
                initial={{ opacity: 0, scale: 0.94, x: 24 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.96, x: -24 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full h-full p-4 flex items-center justify-center"
              >
                <img
                  src={current.image}
                  alt={current.title}
                  className="max-h-full max-w-full object-contain drop-shadow-[0_14px_24px_rgba(42,29,13,0.14)]"
                />
              </motion.div>
            </AnimatePresence>

            {/* Prev / Next Arrows */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous featured dish"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F3E7D2] hover:bg-[#9A5C08] text-[#9A5C08] hover:text-white border border-[#CFAD7C] flex items-center justify-center transition cursor-pointer shadow-xs"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next featured dish"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F3E7D2] hover:bg-[#9A5C08] text-[#9A5C08] hover:text-white border border-[#CFAD7C] flex items-center justify-center transition cursor-pointer shadow-xs"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Bottom Floating Badge Pill inside Image Stage */}
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 bg-[#F3E7D2]/95 text-[#9A5C08] border border-[#CFAD7C] px-3 py-1 rounded-full text-[11px] font-extrabold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#9A5C08]" />
              <span>{current.tag}</span>
            </div>

            <div className="absolute bottom-3 right-3 bg-[#9A5C08] text-white border border-[#9A5C08] px-3 py-1 rounded-full text-xs font-extrabold shadow-xs">
              ₹{current.price}
            </div>
          </div>
        </div>

        {/* Right: Cream & Bronze Slide Details + Quick 4-Thumbnail Strip */}
        <div className="p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 text-[#2A1D0D] bg-[#FCF7EC]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.itemId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32 }}
            >
              <span className="inline-block px-3 py-1 rounded-full bg-[#F3E7D2] border border-[#CFAD7C] text-[#9A5C08] text-[10px] font-extrabold uppercase tracking-[0.12em] mb-3">
                Handcrafted Fresh • Slide 0{activeIndex + 1}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-[2.35rem] font-extrabold text-[#2A1D0D] leading-[1.12] mb-2.5">
                {current.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#5C4326] leading-relaxed max-w-md mb-5">
                {current.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#9A5C08] hover:bg-[#7D4A06] text-white font-extrabold text-xs sm:text-sm transition shadow-sm cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to Bag • ₹{current.price}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onBrowseCategory(current.categoryId)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F3E7D2] hover:bg-[#EAD7B7] text-[#9A5C08] border border-[#CFAD7C] font-bold text-xs sm:text-sm transition cursor-pointer"
                >
                  <span>Browse Section</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onExploreMenu}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#9A5C08] hover:text-[#7D4A06] underline underline-offset-4 px-2 py-1.5 cursor-pointer"
                >
                  <span>Full Menu</span>
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* 4-Food Miniature Card Selector Strip + Auto-Progress Bar */}
          <div className="pt-4 border-t border-[#CFAD7C]/50">
            <div className="grid grid-cols-4 gap-2">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.itemId}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`group relative rounded-xl p-1.5 bg-white border-2 transition-all cursor-pointer overflow-hidden ${
                      isActive
                        ? "border-[#9A5C08] shadow-[0_4px_12px_rgba(154,92,8,0.18)] scale-[1.03]"
                        : "border-[#CFAD7C]/60 opacity-75 hover:opacity-100 hover:border-[#9A5C08]"
                    }`}
                  >
                    <div className="h-11 sm:h-12 w-full flex items-center justify-center">
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    {isActive && (
                      <motion.div
                        key={`prog-${activeIndex}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: isPaused ? 0 : 1 }}
                        transition={{ duration: 3.8, ease: "linear" }}
                        className="absolute bottom-0 left-0 right-0 h-1 bg-[#9A5C08] origin-left"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
