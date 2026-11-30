"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { MenuItem, MenuCategory } from "@/data/menu";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Eye,
  Plus
} from "lucide-react";

interface CategoryHorizontalSectionProps {
  category: MenuCategory;
  onAddToCart: (item: MenuItem) => void;
  onPreviewItem: (item: MenuItem) => void;
}

export default function CategoryHorizontalSection({
  category,
  onAddToCart,
  onPreviewItem,
}: CategoryHorizontalSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 8);
      // Tolerance of 8px for sub-pixel differences
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 8);
    }
  }, []);

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;

    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);

    // Initial check after images/layout stabilize
    const timer = setTimeout(checkScroll, 200);

    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
      clearTimeout(timer);
    };
  }, [checkScroll, category.items]);

  const handleScroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.75;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Category Header */}
      <div className="flex items-center justify-between border-b border-[#E8D8C6] pb-2">
        <div className="pr-4">
          <h3 className="text-xl sm:text-2xl font-semibold text-[#2F2622] font-serif">
            {category.name}
          </h3>
          {category.description && (
            <p className="text-xs text-stone-500 mt-0.5">
              {category.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="text-xs font-semibold text-[#A97A55] bg-[#F4EEE7] px-3 py-1 rounded-full border border-[#E8D8C6]">
            {category.items.length} items
          </span>

          {/* Left / Right Scroll Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleScroll("left")}
              disabled={!canScrollLeft}
              className={`p-2 rounded-full border transition cursor-pointer shadow-2xs flex items-center justify-center ${
                canScrollLeft
                  ? "bg-white border-[#E8D8C6] text-[#2F2622] hover:bg-[#FAF4ED] hover:border-[#A97A55] active:scale-95"
                  : "bg-[#F4EEE7]/60 border-[#E8D8C6]/50 text-stone-300 opacity-40 cursor-not-allowed"
              }`}
              title="Scroll left"
              aria-label={`Scroll ${category.name} left`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll("right")}
              disabled={!canScrollRight}
              className={`p-2 rounded-full border transition cursor-pointer shadow-2xs flex items-center justify-center ${
                canScrollRight
                  ? "bg-[#2F2622] border-[#2F2622] text-white hover:bg-[#A97A55] hover:border-[#A97A55] active:scale-95"
                  : "bg-[#F4EEE7]/60 border-[#E8D8C6]/50 text-stone-300 opacity-40 cursor-not-allowed"
              }`}
              title="Scroll right"
              aria-label={`Scroll ${category.name} right`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Right side horizontal scrolling container */}
      <div className="relative group/scroller">
        {/* Subtle Edge Gradients indicating more content */}
        {canScrollLeft && (
          <div className="pointer-events-none absolute left-0 top-0 bottom-5 w-10 bg-gradient-to-r from-[#FBF8F4] to-transparent z-10" />
        )}
        {canScrollRight && (
          <div className="pointer-events-none absolute right-0 top-0 bottom-5 w-10 bg-gradient-to-l from-[#FBF8F4] to-transparent z-10" />
        )}

        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto pt-2 pb-5 px-1 -mx-1 scroll-smooth snap-x snap-mandatory focus:outline-none"
          style={{
            scrollbarWidth: "thin",
          }}
        >
          {category.items.map((item) => (
            <article
              key={item.id}
              className="w-[85vw] max-w-[340px] sm:w-[320px] lg:w-[370px] shrink-0 snap-start overflow-hidden rounded-[1.75rem] border border-[#E8D8C6] bg-white shadow-[0_4px_20px_rgba(47,38,34,0.04)] hover:shadow-xl transition duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Item Image with Badges */}
                <div
                  onClick={() => onPreviewItem(item)}
                  className="relative h-64 sm:h-72 w-full overflow-hidden bg-white border-b border-[#E8D8C6]/50 flex items-center justify-center p-3 cursor-zoom-in"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-contain p-2 group-hover:scale-105 transition-transform duration-300 drop-shadow-xs"
                  />

                  {/* Veg / Non-Veg Indicator */}
                  <div className="absolute top-3 left-3 z-10 bg-white/95 backdrop-blur-xs p-1.5 rounded-lg shadow-xs border border-stone-200">
                    {item.isVeg ? (
                      <div className="w-4 h-4 rounded-xs border-2 border-emerald-600 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-emerald-600" />
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-xs border-2 border-rose-600 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-rose-600" />
                      </div>
                    )}
                  </div>

                  {/* Badges on right side */}
                  <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-1.5">
                    {item.badge && (
                      <span className="rounded-full bg-[#A97A55] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-white shadow-xs">
                        {item.badge}
                      </span>
                    )}
                    {item.isSpicy && (
                      <span className="rounded-full bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white shadow-xs flex items-center space-x-1">
                        <Flame className="w-2.5 h-2.5" />
                        <span>Spicy</span>
                      </span>
                    )}
                    {item.pieces && (
                      <span className="rounded-full bg-white/95 text-[#2F2622] px-2.5 py-1 text-[10px] font-bold shadow-xs border border-stone-200">
                        {item.pieces}
                      </span>
                    )}
                  </div>

                  {/* Hover zoom hint */}
                  <div className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-white text-[10px] px-2 py-1 rounded-full flex items-center space-x-1 backdrop-blur-xs">
                    <Eye className="w-3 h-3" />
                    <span>View Full</span>
                  </div>
                </div>

                {/* Item Details */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-base font-semibold text-[#2F2622] leading-snug">
                      {item.name}
                    </h4>
                    <span className="text-lg font-bold text-[#A97A55] font-serif whitespace-nowrap">
                      ₹{item.price}
                    </span>
                  </div>

                  {item.description && (
                    <p className="mt-2 text-xs leading-relaxed text-[#3B312C]/80 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Order Actions: Compact Add to Order + Swiggy + Zomato */}
              <div className="p-4 sm:p-5 pt-0 flex items-center gap-1.5 sm:gap-2">
                {/* Add to Cart / Order (Smaller) */}
                <button
                  type="button"
                  onClick={() => onAddToCart(item)}
                  className="flex-1 min-w-0 py-2 px-2.5 sm:px-3 rounded-full bg-[#F4EEE7] hover:bg-[#A97A55] text-[#2F2622] hover:text-white border border-[#E8D8C6] text-[11px] sm:text-xs font-semibold transition flex items-center justify-center gap-1 cursor-pointer shadow-2xs truncate"
                  title={`Add ${item.name} to order`}
                >
                  <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span className="truncate">Add • ₹{item.price}</span>
                </button>

                {/* Swiggy Button */}
                <a
                  href="https://www.swiggy.com/city/chennai/cafe-7-porur-rest1425555"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-2.5 sm:px-3 rounded-full bg-[#FFF5ED] hover:bg-[#FC8019] text-[#E46000] hover:text-white border border-[#FED7AA] hover:border-[#FC8019] text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer shadow-2xs shrink-0 group/swiggy"
                  title={`Order ${item.name} on Swiggy`}
                  aria-label={`Order ${item.name} on Swiggy`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FC8019] group-hover/swiggy:bg-white transition-colors" />
                  <span>Swiggy</span>
                </a>

                {/* Zomato Button */}
                <a
                  href="https://www.zomato.com/chennai/cafe-7-valasaravakkam/order"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-2.5 sm:px-3 rounded-full bg-[#FFF1F2] hover:bg-[#E23744] text-[#E23744] hover:text-white border border-[#FECDD3] hover:border-[#E23744] text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer shadow-2xs shrink-0 group/zomato"
                  title={`Order ${item.name} on Zomato`}
                  aria-label={`Order ${item.name} on Zomato`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E23744] group-hover/zomato:bg-white transition-colors" />
                  <span className="italic">zomato</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
