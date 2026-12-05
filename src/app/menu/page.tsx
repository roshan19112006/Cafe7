"use client";

import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { MenuItem } from "@/data/menu";
import { useCart } from "@/context/CartContext";
import CategoryHorizontalSection from "@/components/CategoryHorizontalSection";
import ProductDetailModal from "@/components/ProductDetailModal";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  ChevronDown,
  Star,
  LayoutGrid,
  ArrowLeft,
} from "lucide-react";

const SHORTCUT_MAP: Record<string, string> = {
  b: "burgers",
  bu: "burgers",
  w: "wraps",
  wr: "wraps",
  f: "fries",
  fr: "fries",
  c: "coffee",
  co: "coffee",
  a: "appetizers",
  ap: "appetizers",
  wi: "chicken-wings",
  t: "chicken-tenders",
  te: "chicken-tenders",
  i: "iced-tea",
  ic: "iced-tea",
  s: "milk-shakes",
  sh: "milk-shakes",
  l: "lemonades",
  le: "lemonades",
  m: "mojitos",
  mo: "mojitos",
  r: "refreshers",
  re: "refreshers",
  d: "beverages",
  dr: "beverages",
  de: "desserts",
  cb: "combos",
};

function MenuCatalogueContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { menuCategories, addToCart, setIsMenuCardOpen, setIsPickerOpen } = useCart();

  const initialCat = searchParams.get("category") || "all";
  const [activeTab, setActiveTab] = useState<string>(initialCat);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dietaryFilter, setDietaryFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [bestsellerOnly, setBestsellerOnly] = useState<boolean>(false);
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState<boolean>(false);
  const [selectedPreviewItem, setSelectedPreviewItem] = useState<MenuItem | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const paramCat = searchParams.get("category") || "all";
    setActiveTab(paramCat);
  }, [searchParams]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#menu-search-input") {
      setTimeout(() => searchInputRef.current?.focus(), 200);
    }
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsCatDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsCatDropdownOpen(false);
    };
    document.addEventListener("click", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const totalItemCount = useMemo(
    () => menuCategories.reduce((acc, cat) => acc + cat.items.length, 0),
    [menuCategories]
  );

  const dropdownOptions = useMemo(() => {
    return [
      { id: "all", label: "All Categories", count: totalItemCount },
      ...menuCategories.map((cat) => ({
        id: cat.id,
        label: cat.name,
        count: cat.items.length,
      })),
    ];
  }, [menuCategories, totalItemCount]);

  const matchesCategoryTab = (catId: string, tab: string) => {
    if (tab === "all") return true;
    if (tab === "burgers") {
      return (
        catId === "chicken-crunch-burgers" ||
        catId === "grilled-chicken-burgers" ||
        catId === "veg-burgers"
      );
    }
    if (tab === "fries") return catId === "fries" || catId === "loaded-fries";
    if (tab === "fries-only") return catId === "fries";
    if (tab === "coffee") return catId === "hot-cold-coffee";
    if (tab === "milk-shakes") return catId === "signature-milk-shakes";
    if (tab === "desserts") {
      return (
        catId === "ice-cream-delights" ||
        catId === "brownie-sundaes" ||
        catId === "cheesecake-bites"
      );
    }
    return catId === tab;
  };

  const displayedCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const shortcutTarget = q ? SHORTCUT_MAP[q] : undefined;

    return menuCategories
      .filter((cat) => {
        if (shortcutTarget) return matchesCategoryTab(cat.id, shortcutTarget);
        if (q.length > 0 || activeTab === "all") return true;
        return matchesCategoryTab(cat.id, activeTab);
      })
      .map((cat) => {
        const items = cat.items.filter((item) => {
          if (q && !shortcutTarget) {
            const matchName = item.name.toLowerCase().includes(q);
            const matchDesc = item.description?.toLowerCase().includes(q);
            const matchCat = cat.name.toLowerCase().includes(q);
            if (!matchName && !matchDesc && !matchCat) return false;
          }
          if (dietaryFilter === "veg" && !item.isVeg) return false;
          if (dietaryFilter === "non-veg" && item.isVeg) return false;
          if (bestsellerOnly && !item.badge) return false;
          return true;
        });
        return { ...cat, items };
      })
      .filter((cat) => cat.items.length > 0);
  }, [menuCategories, activeTab, searchQuery, dietaryFilter, bestsellerOnly]);

  const filteredItemCount = useMemo(
    () => displayedCategories.reduce((sum, c) => sum + c.items.length, 0),
    [displayedCategories]
  );

  const activeDropdownLabel = useMemo(() => {
    if (activeTab === "burgers") return "Gourmet Burgers";
    if (activeTab === "fries") return "Fries & Loaded Fries";
    if (activeTab === "desserts") return "All Desserts";
    return dropdownOptions.find((o) => o.id === activeTab)?.label || "All Categories";
  }, [activeTab, dropdownOptions]);

  const selectCategory = (catId: string) => {
    setActiveTab(catId);
    setIsCatDropdownOpen(false);
    const nextUrl = catId === "all" ? "/menu" : `/menu?category=${encodeURIComponent(catId)}`;
    router.replace(nextUrl, { scroll: false });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setDietaryFilter("all");
    setBestsellerOnly(false);
    selectCategory("all");
  };

  return (
    <div className="pb-10 sm:pb-14">
      {/* Page Intro Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mb-6 sm:mb-8"
      >
        <div className="flex items-center justify-between flex-wrap gap-2.5 mb-2">
          <span className="section-tag mb-0">Official QR Menu Catalogue</span>
          {activeTab !== "all" && (
            <button
              type="button"
              onClick={() => setIsPickerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B] text-xs font-bold hover:bg-[#9A6B14] hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Categories</span>
            </button>
          )}
        </div>
        <h1 className="font-serif text-3xl sm:text-[2.85rem] font-extrabold text-[#111111] leading-[1.12] tracking-[-0.025em]">
          Café 7 <em className="not-italic text-[#9A6B14]">Complete Menu</em>
        </h1>
        <p className="text-sm sm:text-[1.025rem] text-[#2A241D] mt-2 max-w-[680px] leading-[1.6]">
          All {totalItemCount} freshly prepared dishes, drinks &amp; desserts across {menuCategories.length} categories — matching our counter QR code menu price-for-price.
        </p>
      </motion.div>

      {/* Controls Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="menu-controls"
      >
        <div className="flex flex-wrap md:flex-nowrap items-center gap-3 md:gap-4 w-full">
          {/* Custom Category Dropdown */}
          <div ref={dropdownRef} className="relative w-full md:w-[270px] shrink-0 z-30">
            <button
              type="button"
              onClick={() => setIsCatDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isCatDropdownOpen}
              className="w-full flex items-center gap-2.5 bg-[#F7F1E2] text-[#111111] border border-[#C9A24B]/60 hover:border-[#9A6B14] rounded-2xl px-4 py-2.5 text-sm font-bold transition cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#111111] text-[#F4D27B] shrink-0">
                <LayoutGrid className="w-4 h-4" />
              </span>
              <span className="flex-1 text-left truncate">{activeDropdownLabel}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#111111] transition-transform duration-200 ${
                  isCatDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {isCatDropdownOpen && (
                <motion.ul
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  role="listbox"
                  className="absolute top-[calc(100%+8px)] left-0 w-full sm:w-[300px] max-h-[380px] overflow-y-auto p-2 bg-[#111111] border-2 border-[#C9A24B] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] z-50"
                >
                  {dropdownOptions.map((opt) => {
                    const isActive = activeTab === opt.id;
                    return (
                      <li key={opt.id}>
                        <button
                          type="button"
                          onClick={() => selectCategory(opt.id)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[0.85rem] font-semibold text-left transition cursor-pointer ${
                            isActive
                              ? "bg-[#C48A18] text-white font-bold"
                              : "text-[#F5EFE0] hover:bg-white/10"
                          }`}
                        >
                          <span className="truncate">{opt.label}</span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              isActive
                                ? "bg-white/25 text-white"
                                : "bg-white/10 text-[#F4D27B]"
                            }`}
                          >
                            {opt.count}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {/* Pill Search Box */}
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-[#5C4E3C] pointer-events-none" />
            <input
              ref={searchInputRef}
              id="menu-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search burgers, fries, coffee, brownie sundae, cheesecake..."
              aria-label="Search menu products"
              className="w-full py-2.5 sm:py-3 pl-10 sm:pl-11 pr-9 rounded-full border border-[#C9A24B]/60 bg-[#F7F1E2] focus:bg-white focus:border-[#111111] focus:outline-none text-base sm:text-[0.95rem] text-[#111111] placeholder:text-[#5C4E3C] placeholder:text-sm transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search input"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5C4E3C] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* QR Menu Card Button */}
          <button
            type="button"
            onClick={() => setIsMenuCardOpen(true)}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-[#111111] hover:bg-[#9A6B14] text-[#F4D27B] hover:text-white border border-[#C9A24B] font-bold text-xs sm:text-[0.85rem] shadow-sm hover:-translate-y-0.5 transition cursor-pointer shrink-0"
            title="View Official QR Print Menu"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
            </svg>
            <span className="hidden sm:inline">QR Print Menu</span>
          </button>
        </div>

        {/* Dietary & Bestseller Filter Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pt-2 border-t border-[#C9A24B]/25">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none pb-0.5 sm:pb-0">
            {[
              { id: "all" as const, label: "All Items", activeBg: "bg-[#111111] border-[#C9A24B]", dotColor: null },
              { id: "veg" as const, label: "Pure Veg", activeBg: "bg-[#16A34A] border-[#16A34A]", dotColor: "#16A34A" },
              { id: "non-veg" as const, label: "Non-Veg", activeBg: "bg-[#DC2626] border-[#DC2626]", dotColor: "#DC2626" },
            ].map((pill) => {
              const isSelected = dietaryFilter === pill.id;
              return (
                <motion.button
                  key={pill.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setDietaryFilter(pill.id)}
                  className={`relative whitespace-nowrap inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[0.84rem] font-bold border transition cursor-pointer z-10 ${
                    isSelected
                      ? pill.id === "all"
                        ? "text-[#F4D27B] border-transparent"
                        : "text-white border-transparent"
                      : "bg-[#F7F1E2] text-[#111111] border-[#C9A24B]/40 hover:bg-[#EFE4CA]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="menu-dietary-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className={`absolute inset-0 rounded-full -z-10 ${pill.activeBg}`}
                    />
                  )}
                  {pill.dotColor && (
                    <span
                      className="w-3.5 h-3.5 rounded-[4px] border-[1.5px] bg-white inline-flex items-center justify-center"
                      style={{ borderColor: pill.dotColor }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: pill.dotColor }}
                      />
                    </span>
                  )}
                  <span>{pill.label}</span>
                </motion.button>
              );
            })}

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setBestsellerOnly((prev) => !prev)}
              className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[0.84rem] font-bold border transition cursor-pointer ${
                bestsellerOnly
                  ? "bg-[#9A6B14] text-white border-[#9A6B14] shadow-sm"
                  : "bg-[#F7F1E2] text-[#111111] border-[#C9A24B]/40 hover:bg-[#EFE4CA]"
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>House Specials</span>
            </motion.button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs sm:text-[0.84rem] text-[#2A241D]">
            <span>
              {filteredItemCount} of {totalItemCount} items shown
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#9A6B14] font-bold underline cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </motion.div>

      {/* Horizontal Right-Side Scrolling Category Sections */}
      <div className="space-y-12">
        {displayedCategories.length === 0 ? (
          <div className="text-center py-16 px-6 bg-white rounded-[28px] border-2 border-dashed border-[#C9A24B]/60">
            <Search className="w-12 h-12 mx-auto text-[#9A6B14] mb-3" />
            <h3 className="font-serif text-2xl text-[#111111] mb-1.5">
              No matching menu items
            </h3>
            <p className="text-sm text-[#5C4E3C] max-w-md mx-auto mb-5">
              Try clearing your filters or searching another dish name.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B] hover:bg-[#9A6B14] hover:text-white text-xs font-bold transition cursor-pointer"
            >
              Show Complete Menu
            </button>
          </div>
        ) : (
          displayedCategories.map((category) => (
            <CategoryHorizontalSection
              key={category.id}
              category={category}
              onAddToCart={(item) => addToCart(item)}
              onPreviewItem={setSelectedPreviewItem}
            />
          ))
        )}
      </div>

      {/* Product Detail Modal */}
      <ProductDetailModal
        item={selectedPreviewItem}
        onClose={() => setSelectedPreviewItem(null)}
        onAddConfiguredToCart={(item, extraCost, suffix) =>
          addToCart(item, extraCost, suffix)
        }
      />
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-[#111111] font-serif text-lg">
          Loading Café 7 QR Menu...
        </div>
      }
    >
      <MenuCatalogueContent />
    </Suspense>
  );
}
