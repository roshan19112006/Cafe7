"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { MenuItem, MenuCategory } from "@/data/menu";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Eye,
  Plus,
} from "lucide-react";

interface CategoryHorizontalSectionProps {
  category: MenuCategory;
  onAddToCart: (item: MenuItem) => void;
  onPreviewItem: (item: MenuItem) => void;
}

function CategoryHorizontalSection({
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
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 8);
    }
  }, []);

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;

    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);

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
    <motion.div
      id={`cat-section-${category.id}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="scroll-mt-28"
      style={{ contentVisibility: "auto", containIntrinsicSize: "460px" }}
    >
      {/* Badge Category Header */}
      <div className="category-section-header">
        <div className="flex items-center justify-between gap-2 sm:gap-3 w-full">
          <h3 className="font-serif text-lg sm:text-[1.65rem] font-extrabold text-[#111111] leading-tight m-0 truncate">
            {category.name}
          </h3>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <span className="category-header-count">
              {category.items.length} items
            </span>

            {/* Left / Right Scroll Buttons */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => handleScroll("left")}
                disabled={!canScrollLeft}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border transition flex items-center justify-center ${
                  canScrollLeft
                    ? "bg-[#F4E8C9] border-[#C9A24B] text-[#111111] hover:bg-[#111111] hover:text-[#F4D27B] cursor-pointer active:scale-95"
                    : "bg-[#F7F1E2] border-black/8 text-[#111111]/25 cursor-not-allowed"
                }`}
                title="Scroll left"
                aria-label={`Scroll ${category.name} left`}
              >
                <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll("right")}
                disabled={!canScrollRight}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border transition flex items-center justify-center ${
                  canScrollRight
                    ? "bg-[#111111] border-[#C9A24B] text-[#F4D27B] hover:bg-[#9A6B14] hover:text-white cursor-pointer shadow-xs active:scale-95"
                    : "bg-[#F7F1E2] border-black/8 text-[#111111]/25 cursor-not-allowed"
                }`}
                title="Scroll right"
                aria-label={`Scroll ${category.name} right`}
              >
                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </div>
        </div>

        {category.description && (
          <p className="text-xs sm:text-[0.875rem] text-[#5C4E3C] leading-snug m-0">
            {category.description}
          </p>
        )}
      </div>

      {/* Horizontal Scroll Track */}
      <div className="relative group/scroller">
        {canScrollLeft && (
          <div className="pointer-events-none absolute left-0 top-0 bottom-5 w-10 bg-gradient-to-r from-[#F7F1E2] to-transparent z-10" />
        )}
        {canScrollRight && (
          <div className="pointer-events-none absolute right-0 top-0 bottom-5 w-10 bg-gradient-to-l from-[#F7F1E2] to-transparent z-10" />
        )}

        <div
          ref={scrollRef}
          className="flex gap-4 sm:gap-6 overflow-x-auto pt-1 pb-5 sm:pb-6 px-2 -mx-2 scroll-smooth snap-x snap-mandatory focus:outline-none"
          style={{
            scrollbarWidth: "thin",
          }}
        >
          {category.items.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{
                duration: 0.38,
                delay: Math.min(idx * 0.04, 0.2),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="product-card w-[76vw] max-w-[295px] sm:w-[310px] lg:w-[330px] shrink-0 snap-start group"
            >
              <div>
                {/* Item Image */}
                <div
                  onClick={() => onPreviewItem(item)}
                  className="product-card-media"
                  title={`Click to view details for ${item.name}`}
                >
                  <div className="card-tag-left">
                    <span
                      className={`dietary-tag ${item.isVeg ? "veg" : "non-veg"}`}
                      title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                    />
                    {item.badge && (
                      <span className="rounded-full bg-[#111111] border border-[#C9A24B] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.05em] text-[#F4D27B] shadow-xs whitespace-nowrap">
                        {item.badge}
                      </span>
                    )}
                    {item.isSpicy && (
                      <span className="rounded-full bg-[#DC2626] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.05em] text-white shadow-xs flex items-center gap-1 whitespace-nowrap">
                        <Flame className="w-2.5 h-2.5" />
                        <span>Spicy</span>
                      </span>
                    )}
                    {item.pieces && (
                      <span className="rounded-full bg-white text-[#111111] px-2.5 py-0.5 text-[10px] font-bold shadow-xs border border-[#C9A24B]/50 whitespace-nowrap">
                        {item.pieces}
                      </span>
                    )}
                  </div>

                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 82vw, 330px"
                    unoptimized={item.image.startsWith("data:")}
                    className="product-card-img p-3"
                  />

                  <div className="absolute bottom-3 right-3 bg-[#111111]/90 backdrop-blur-xs text-[#F4D27B] border border-[#C9A24B] text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-150">
                    <Eye className="w-3 h-3" />
                    <span>Inspect</span>
                  </div>
                </div>

                {/* Item Details */}
                <div className="px-4 sm:px-5 pt-3.5 sm:pt-5 pb-2.5 sm:pb-3 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 sm:gap-3 mb-1.5 sm:mb-2">
                    <h4 className="font-serif text-[1.02rem] sm:text-[1.15rem] font-bold text-[#111111] leading-snug tracking-[-0.01em]">
                      {item.name}
                    </h4>
                    <span className="font-sans text-[1.1rem] sm:text-[1.25rem] font-extrabold text-[#9A6B14] whitespace-nowrap">
                      ₹{item.price}
                    </span>
                  </div>

                  {item.description && (
                    <p className="text-[0.78rem] sm:text-[0.825rem] leading-relaxed text-[#2A241D] line-clamp-2 mb-0.5 sm:mb-1">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Order Actions Footer */}
              <div className="product-card-footer">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => onAddToCart(item)}
                  className="flex-1 min-w-0 py-2 px-2.5 sm:px-3 rounded-full bg-[#111111] hover:bg-[#9A6B14] text-[#F4D27B] hover:text-white border border-[#C9A24B] text-xs sm:text-[0.8rem] font-bold transition flex items-center justify-center gap-1 cursor-pointer truncate"
                  title={`Add ${item.name} to order`}
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Add • ₹{item.price}</span>
                </motion.button>

                <a
                  href="https://www.swiggy.com/city/chennai/cafe-7-porur-rest1425555"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-2.5 sm:px-3 rounded-full bg-[#FFF5ED] hover:bg-[#FC8019] text-[#FC8019] hover:text-white border border-[#FED7AA] hover:border-[#FC8019] text-xs sm:text-[0.8rem] font-bold transition inline-flex items-center justify-center shrink-0"
                  title={`Order ${item.name} on Swiggy`}
                  aria-label={`Order ${item.name} on Swiggy`}
                >
                  Swiggy
                </a>

                <a
                  href="https://www.zomato.com/chennai/cafe-7-valasaravakkam/order"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 px-2.5 sm:px-3 rounded-full bg-[#FFF1F2] hover:bg-[#E23744] text-[#E23744] hover:text-white border border-[#FECDD3] hover:border-[#E23744] text-xs sm:text-[0.8rem] font-bold transition inline-flex items-center justify-center shrink-0"
                  title={`Order ${item.name} on Zomato`}
                  aria-label={`Order ${item.name} on Zomato`}
                >
                  Zomato
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default React.memo(CategoryHorizontalSection);
