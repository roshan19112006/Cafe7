"use client";

import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { MENU_CATEGORIES, MenuItem } from "@/data/menu";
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

interface DropdownOption {
  id: string;
  label: string;
  count: number;
  group?: string;
}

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
  cb: "combos",
};

function MenuCatalogueContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCart, setIsMenuCardOpen, setIsPickerOpen } = useCart();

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
    () => MENU_CATEGORIES.reduce((acc, cat) => acc + cat.items.length, 0),
    []
  );

  const dropdownOptions = useMemo<DropdownOption[]>(() => {
    const countFor = (id: string) =>
      MENU_CATEGORIES.find((c) => c.id === id)?.items.length || 0;
    return [
      { id: "all", label: "All Categories", count: totalItemCount },
      { id: "chicken-crunch-burgers", label: "Chicken Crunch Burgers", count: countFor("chicken-crunch-burgers"), group: "Burgers & Wraps" },
      { id: "grilled-chicken-burgers", label: "Grilled Chicken Burgers", count: countFor("grilled-chicken-burgers"), group: "Burgers & Wraps" },
      { id: "veg-burgers", label: "Veg Burgers", count: countFor("veg-burgers"), group: "Burgers & Wraps" },
      { id: "wraps", label: "Wraps", count: countFor("wraps"), group: "Burgers & Wraps" },
      { id: "combos", label: "Combos", count: countFor("combos"), group: "Burgers & Wraps" },
      { id: "appetizers", label: "Appetizers", count: countFor("appetizers"), group: "Starters & Fries" },
      { id: "chicken-wings", label: "Chicken Wings", count: countFor("chicken-wings"), group: "Starters & Fries" },
      { id: "chicken-tenders", label: "Chicken Tenders", count: countFor("chicken-tenders"), group: "Starters & Fries" },
      { id: "fries-only", label: "Fries", count: countFor("fries"), group: "Starters & Fries" },
      { id: "loaded-fries", label: "Loaded Fries", count: countFor("loaded-fries"), group: "Starters & Fries" },
      { id: "coffee", label: "Hot & Cold Coffee", count: countFor("hot-cold-coffee"), group: "Drinks" },
      { id: "iced-tea", label: "Iced Tea", count: countFor("iced-tea"), group: "Drinks" },
      { id: "milk-shakes", label: "Signature Milk Shakes", count: countFor("signature-milk-shakes"), group: "Drinks" },
      { id: "lemonades", label: "Lemonade", count: countFor("lemonades"), group: "Drinks" },
      { id: "mojitos", label: "Mojitos", count: countFor("mojitos"), group: "Drinks" },
      { id: "refreshers", label: "Refreshers", count: countFor("refreshers"), group: "Drinks" },
      { id: "beverages", label: "Beverages", count: countFor("beverages"), group: "Drinks" },
    ];
  }, [totalItemCount]);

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
    return catId === tab;
  };

  const displayedCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const shortcutTarget = q ? SHORTCUT_MAP[q] : undefined;

    return MENU_CATEGORIES.filter((cat) => {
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
  }, [activeTab, searchQuery, dietaryFilter, bestsellerOnly]);

  const filteredItemCount = useMemo(
    () => displayedCategories.reduce((sum, c) => sum + c.items.length, 0),
    [displayedCategories]
  );

  const activeDropdownLabel = useMemo(() => {
    if (activeTab === "burgers") return "Gourmet Burgers";
    if (activeTab === "fries") return "Fries & Loaded Fries";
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
          <span className="section-tag mb-0">Kitchen &amp; Barista Lineup</span>
          {activeTab !== "all" && (
            <button
              type="button"
              onClick={() => setIsPickerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#171311] text-white text-xs font-bold hover:bg-[#E85D2A] transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Sections</span>
            </button>
          )}
        </div>
        <h1 className="font-serif text-3xl sm:text-[2.85rem] font-extrabold text-[#171311] leading-[1.12] tracking-[-0.025em]">
          Every Fresh <em className="not-italic text-[#E85D2A]">Bite &amp; Pour</em>
        </h1>
        <p className="text-sm sm:text-[1.025rem] text-[#4E453F] mt-2 max-w-[680px] leading-[1.6]">
          Swipe across {totalItemCount} freshly prepared creations across {MENU_CATEGORIES.length} kitchen and coffee-bar sections—add straight to your pickup bag or jump to Swiggy and Zomato.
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
              className="w-full flex items-center gap-2.5 bg-[#F6F4F0] text-[#171311] border border-black/10 hover:border-[#E85D2A] rounded-2xl px-4 py-2.5 text-sm font-bold transition cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#171311] text-white shrink-0">
                <LayoutGrid className="w-4 h-4" />
              </span>
              <span className="flex-1 text-left truncate">{activeDropdownLabel}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#171311] transition-transform duration-200 ${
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
                  className="absolute top-[calc(100%+8px)] left-0 w-full sm:w-[300px] max-h-[380px] overflow-y-auto p-2 bg-[#171311] border border-white/15 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] z-50"
                >
                  {(() => {
                    let lastGroup = "";
                    return dropdownOptions.map((opt) => {
                      const showGroup = opt.group && opt.group !== lastGroup;
                      if (opt.group) lastGroup = opt.group;
                      const isActive = activeTab === opt.id;
                      return (
                        <React.Fragment key={opt.id}>
                          {showGroup && (
                            <li className="px-3 pt-2.5 pb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#FF9D76]">
                              {opt.group}
                            </li>
                          )}
                          <li>
                            <button
                              type="button"
                              onClick={() => selectCategory(opt.id)}
                              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[0.85rem] font-semibold text-left transition cursor-pointer ${
                                isActive
                                  ? "bg-[#E85D2A] text-white"
                                  : "text-[#EDE6DD] hover:bg-white/10"
                              }`}
                            >
                              <span className="truncate">{opt.label}</span>
                              <span
                                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                  isActive
                                    ? "bg-white/25 text-white"
                                    : "bg-white/10 text-[#D7CFC6]"
                                }`}
                              >
                                {opt.count}
                              </span>
                            </button>
                          </li>
                        </React.Fragment>
                      );
                    });
                  })()}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {/* Pill Search Box */}
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-[#786D65] pointer-events-none" />
            <input
              ref={searchInputRef}
              id="menu-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Find burgers, wraps, crispy wings, cold brew..."
              aria-label="Search menu products"
              className="w-full py-2.5 sm:py-3 pl-10 sm:pl-11 pr-9 rounded-full border border-black/12 bg-[#F6F4F0] focus:bg-white focus:border-[#E85D2A] focus:outline-none focus:ring-3 focus:ring-[#E85D2A]/15 text-base sm:text-[0.95rem] text-[#171311] placeholder:text-[#786D65] placeholder:text-sm transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search input"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#4E453F] hover:text-[#171311] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Menu Card Button */}
          <button
            type="button"
            onClick={() => setIsMenuCardOpen(true)}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-[#171311] hover:bg-[#E85D2A] text-white font-bold text-xs sm:text-[0.85rem] shadow-sm hover:-translate-y-0.5 transition cursor-pointer shrink-0"
            title="View Official Print Menu Card"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
            </svg>
            <span className="hidden sm:inline">Print Menu</span>
          </button>
        </div>

        {/* Dietary & Bestseller Filter Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pt-2 border-t border-black/6">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none pb-0.5 sm:pb-0">
            {[
              { id: "all" as const, label: "All Dishes", activeBg: "bg-[#171311]", dotColor: null },
              { id: "veg" as const, label: "Pure Veg", activeBg: "bg-[#1E7F5C]", dotColor: "#1E7F5C" },
              { id: "non-veg" as const, label: "Non-Veg", activeBg: "bg-[#DC2626]", dotColor: "#DC2626" },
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
                      ? "text-white border-transparent"
                      : "bg-[#F6F4F0] text-[#4E453F] border-black/10 hover:bg-[#ECE7DF]"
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
                  ? "bg-[#E85D2A] text-white border-[#E85D2A] shadow-sm"
                  : "bg-[#F6F4F0] text-[#4E453F] border-black/10 hover:bg-[#ECE7DF]"
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>House Favorites</span>
            </motion.button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs sm:text-[0.84rem] text-[#4E453F]">
            <span>
              {filteredItemCount} of {totalItemCount} plates shown
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#E85D2A] font-bold underline cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </div>
      </motion.div>

      {/* Horizontal Right-Side Scrolling Category Sections */}
      <div className="space-y-12">
        {displayedCategories.length === 0 ? (
          <div className="text-center py-16 px-6 bg-white rounded-[28px] border border-dashed border-black/15">
            <Search className="w-12 h-12 mx-auto text-[#786D65] mb-3" />
            <h3 className="font-serif text-2xl text-[#171311] mb-1.5">
              Nothing matched those filters
            </h3>
            <p className="text-sm text-[#4E453F] max-w-md mx-auto mb-5">
              Try a different keyword or reset the dietary toggles to view every dish in our kitchen.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-full bg-[#171311] text-white hover:bg-[#E85D2A] text-xs font-bold transition cursor-pointer"
            >
              Show Everything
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
        <div className="py-24 text-center text-[#171311] font-serif text-lg">
          Warming up the Café 7 catalogue...
        </div>
      }
    >
      <MenuCatalogueContent />
    </Suspense>
  );
}
