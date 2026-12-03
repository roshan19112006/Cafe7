"use client";

import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { MENU_CATEGORIES, MenuItem } from "@/data/menu";
import { useCart } from "@/context/CartContext";
import CategoryHorizontalSection from "@/components/CategoryHorizontalSection";
import ProductDetailModal from "@/components/ProductDetailModal";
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

  // Sync URL ?category= changes
  useEffect(() => {
    const paramCat = searchParams.get("category") || "all";
    setActiveTab(paramCat);
  }, [searchParams]);

  // Focus search input if navigated via #menu-search-input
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
    <div className="pb-8 sm:pb-12">
      {/* Page Intro Header matching cafe7.web.app/pages/menu.html */}
      <div className="mb-5 sm:mb-8">
        <div className="flex items-center justify-between flex-wrap gap-2.5 mb-2">
          <span className="section-tag mb-0">Signature Plates &amp; Pours</span>
          {activeTab !== "all" && (
            <button
              type="button"
              onClick={() => setIsPickerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3E6C4] text-[#9A6B14] border border-[#C9A24B] text-xs font-bold hover:bg-[#D48006] hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Categories</span>
            </button>
          )}
        </div>
        <h1 className="font-serif text-2xl sm:text-[2.75rem] font-bold text-[#9A6B14] leading-[1.15] tracking-[-0.02em]">
          The Culinary <em className="not-italic text-[#D48006]">Catalogue</em>
        </h1>
        <p className="text-sm sm:text-[1.025rem] text-[#111111] mt-2 max-w-[680px] leading-[1.6]">
          Explore all {totalItemCount} handcrafted culinary creations across {MENU_CATEGORIES.length} sections. Prepared fresh to order with pure ingredients, artisanal brioche buns, and served with utmost care.
        </p>
      </div>

      {/* Controls Toolbar */}
      <div className="menu-controls">
        <div className="flex flex-wrap md:flex-nowrap items-center gap-3 md:gap-4 w-full">
          {/* Custom Category Dropdown */}
          <div ref={dropdownRef} className="relative w-full md:w-[270px] shrink-0 z-30">
            <button
              type="button"
              onClick={() => setIsCatDropdownOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={isCatDropdownOpen}
              className="w-full flex items-center gap-2.5 bg-white text-[#111111] border-[1.5px] border-[rgba(169,116,28,0.2)] hover:border-[#C9A24B] rounded-[14px] px-4 py-2.5 text-sm font-bold shadow-[0_2px_8px_rgba(169,116,28,0.06)] transition cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-[9px] bg-[#F4EAD2] text-[#9A6B14] shrink-0">
                <LayoutGrid className="w-4 h-4" />
              </span>
              <span className="flex-1 text-left truncate">{activeDropdownLabel}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#111111] transition-transform duration-200 ${
                  isCatDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isCatDropdownOpen && (
              <ul
                role="listbox"
                className="absolute top-[calc(100%+8px)] left-0 w-full sm:w-[300px] max-h-[380px] overflow-y-auto p-2 bg-[#F3E6C4] border border-[rgba(232,177,74,0.3)] outline-1 outline-[#C9A24B] rounded-[18px] shadow-[0_18px_40px_rgba(169,116,28,0.45)] z-50"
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
                          <li className="px-3 pt-2.5 pb-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#9A6B14]">
                            {opt.group}
                          </li>
                        )}
                        <li>
                          <button
                            type="button"
                            onClick={() => selectCategory(opt.id)}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[0.85rem] font-semibold text-left transition cursor-pointer ${
                              isActive
                                ? "bg-gradient-to-br from-[#D48006] to-[#B06800] text-[#FFF8E1]"
                                : "text-[#9A6B14] hover:bg-white/40"
                            }`}
                          >
                            <span className="truncate">{opt.label}</span>
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                isActive
                                  ? "bg-white/25 text-[#FFF8E1]"
                                  : "bg-[rgba(232,177,74,0.22)] text-[#9A6B14]"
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
              </ul>
            )}
          </div>

          {/* Pill Search Box */}
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-[#333333] pointer-events-none" />
            <input
              ref={searchInputRef}
              id="menu-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search burgers, wraps, fries, coffee..."
              aria-label="Search menu products"
              className="w-full py-2.5 sm:py-3 pl-10 sm:pl-11 pr-9 rounded-full border-[1.5px] border-[rgba(169,116,28,0.25)] bg-[#FFF8E1] focus:bg-white focus:border-[#D48006] focus:outline-none focus:ring-3 focus:ring-[#D48006]/20 text-base sm:text-[0.95rem] text-[#26221D] placeholder:text-[#555555] placeholder:text-sm transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search input"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#333333] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Menu Card Button */}
          <button
            type="button"
            onClick={() => setIsMenuCardOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-full bg-gradient-to-br from-[#E58A1F] to-[#D97706] hover:from-[#D97706] hover:to-[#B45309] text-white font-bold text-xs sm:text-[0.85rem] border border-[#D48006] shadow-[0_4px_12px_rgba(217,119,6,0.3)] hover:-translate-y-0.5 transition cursor-pointer shrink-0"
            title="View Official Print Menu Card"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
            </svg>
            <span className="hidden sm:inline">Menu Card</span>
          </button>
        </div>

        {/* Dietary & Bestseller Filter Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pt-2 border-t border-[rgba(169,116,28,0.1)]">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scrollbar-none pb-0.5 sm:pb-0">
            <button
              type="button"
              onClick={() => setDietaryFilter("all")}
              className={`whitespace-nowrap px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[0.85rem] font-bold border transition cursor-pointer ${
                dietaryFilter === "all"
                  ? "bg-[#D48006] text-white border-[#D48006] shadow-[0_4px_14px_rgba(212,128,6,0.35)]"
                  : "bg-[#FFF8E1] text-[#26221D] border-[rgba(169,116,28,0.15)] hover:bg-[#F6EBD3]"
              }`}
            >
              All Items
            </button>

            <button
              type="button"
              onClick={() => setDietaryFilter("veg")}
              className={`whitespace-nowrap inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[0.85rem] font-bold border transition cursor-pointer ${
                dietaryFilter === "veg"
                  ? "bg-[#16A34A] text-white border-[#16A34A] shadow-sm"
                  : "bg-[#FFF8E1] text-[#26221D] border-[rgba(169,116,28,0.15)] hover:bg-[#F6EBD3]"
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-[3px] border-[1.5px] border-[#16A34A] bg-white inline-flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
              </span>
              <span>Veg Only</span>
            </button>

            <button
              type="button"
              onClick={() => setDietaryFilter("non-veg")}
              className={`whitespace-nowrap inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[0.85rem] font-bold border transition cursor-pointer ${
                dietaryFilter === "non-veg"
                  ? "bg-[#DC2626] text-white border-[#DC2626] shadow-sm"
                  : "bg-[#FFF8E1] text-[#26221D] border-[rgba(169,116,28,0.15)] hover:bg-[#F6EBD3]"
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-[3px] border-[1.5px] border-[#DC2626] bg-white inline-flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
              </span>
              <span>Non-Veg</span>
            </button>

            <button
              type="button"
              onClick={() => setBestsellerOnly((prev) => !prev)}
              className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-[0.85rem] font-bold border transition cursor-pointer ${
                bestsellerOnly
                  ? "bg-[#D48006] text-white border-[#D48006] shadow-sm"
                  : "bg-[#FFF8E1] text-[#26221D] border-[rgba(169,116,28,0.15)] hover:bg-[#F6EBD3]"
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Bestsellers Only</span>
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs sm:text-[0.85rem] text-[#111111]">
            <span>
              Showing {filteredItemCount} of {totalItemCount} items
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#D48006] font-semibold underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Right-Side Scrolling Category Sections */}
      <div className="space-y-12">
        {displayedCategories.length === 0 ? (
          <div className="text-center py-16 px-6 bg-white rounded-[28px] border border-dashed border-[rgba(169,116,28,0.2)]">
            <Search className="w-12 h-12 mx-auto text-[#26221D]/40 mb-3" />
            <h3 className="font-serif text-2xl text-[#9A6B14] mb-1.5">
              No matching culinary items
            </h3>
            <p className="text-sm text-[#111111] max-w-md mx-auto mb-5">
              We couldn&apos;t find any menu items matching your filter criteria. Try resetting filters or searching with another term.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-full bg-[#FFF8E1] text-[#D48006] border border-[rgba(169,116,28,0.25)] hover:bg-[#D48006] hover:text-white text-xs font-bold transition cursor-pointer"
            >
              Clear Filters &amp; Show All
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
        <div className="py-24 text-center text-[#9A6B14] font-serif text-lg">
          Loading Café 7 Menu...
        </div>
      }
    >
      <MenuCatalogueContent />
    </Suspense>
  );
}
