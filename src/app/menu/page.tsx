"use client";

import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { MenuItem, requiresSoftDrinkChoice } from "@/data/menu";
import { useCart } from "@/context/CartContext";
import ProductDetailModal from "@/components/ProductDetailModal";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  ChevronDown,
  Star,
  LayoutGrid,
  ArrowLeft,
  Plus,
  Minus,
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

const DRINKS_CAT_IDS = new Set([
  "hot-cold-coffee",
  "iced-tea",
  "signature-milk-shakes",
  "lemonades",
  "refreshers",
  "mojitos",
  "beverages",
]);

const DESSERTS_CAT_IDS = new Set([
  "ice-cream-delights",
  "brownie-sundaes",
  "cheesecake-bites",
]);

type MenuGroup = "all" | "food" | "drinks" | "desserts";

function MenuCatalogueContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    cart,
    menuCategories,
    addToCart,
    updateCartQuantity,
    setIsMenuCardOpen,
  } = useCart();

  const initialCat = searchParams.get("category") || "all";
  const [activeTab, setActiveTab] = useState<string>(initialCat);
  const [groupFilter, setGroupFilter] = useState<MenuGroup>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dietaryFilter, setDietaryFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [bestsellerOnly, setBestsellerOnly] = useState<boolean>(false);
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState<boolean>(false);
  const [selectedPreviewItem, setSelectedPreviewItem] = useState<MenuItem | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const prevParamCatRef = useRef<string>(initialCat);

  useEffect(() => {
    const paramCat = searchParams.get("category") || "all";
    setActiveTab(paramCat);
    if (prevParamCatRef.current !== "all" && paramCat === "all") {
      setSearchQuery("");
      setDietaryFilter("all");
      setBestsellerOnly(false);
    }
    prevParamCatRef.current = paramCat;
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

  // Cart quantities per item.id (summed across variants if customized, or base key for +/-)
  const itemQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of cart) {
      map.set(entry.item.id, (map.get(entry.item.id) || 0) + entry.quantity);
    }
    return map;
  }, [cart]);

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
      return DESSERTS_CAT_IDS.has(catId);
    }
    return catId === tab;
  };

  // Categories shown in the Step-1 Category Directory Grid
  const directoryCategories = useMemo(() => {
    return menuCategories.filter((cat) => {
      if (groupFilter === "drinks") return DRINKS_CAT_IDS.has(cat.id);
      if (groupFilter === "desserts") return DESSERTS_CAT_IDS.has(cat.id);
      if (groupFilter === "food") {
        return !DRINKS_CAT_IDS.has(cat.id) && !DESSERTS_CAT_IDS.has(cat.id);
      }
      return true;
    });
  }, [menuCategories, groupFilter]);

  const isItemsView =
    activeTab !== "all" ||
    searchQuery.trim().length > 0 ||
    dietaryFilter !== "all" ||
    bestsellerOnly;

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

  const activeHeaderTitle = useMemo(() => {
    if (searchQuery.trim()) return `Search: "${searchQuery.trim()}"`;
    if (activeTab === "all") {
      if (groupFilter === "food") return "Food Menu";
      if (groupFilter === "drinks") return "Coffee & Coolers";
      if (groupFilter === "desserts") return "Desserts Menu";
      return "Café 7 Menu";
    }
    return activeDropdownLabel;
  }, [activeTab, activeDropdownLabel, groupFilter, searchQuery]);

  const selectCategory = (catId: string) => {
    setActiveTab(catId);
    setIsCatDropdownOpen(false);
    const nextUrl = catId === "all" ? "/menu" : `/menu?category=${encodeURIComponent(catId)}`;
    if (typeof window !== "undefined") {
      const currentUrl = window.location.pathname + window.location.search;
      if (currentUrl !== nextUrl) {
        router.push(nextUrl, { scroll: false });
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push(nextUrl, { scroll: false });
    }
  };

  const resetToDirectory = () => {
    setSearchQuery("");
    setDietaryFilter("all");
    setBestsellerOnly(false);
    selectCategory("all");
  };

  const handleDecrement = (item: MenuItem) => {
    const baseKey = `${item.id}::${item.name}`;
    const matchingBase = cart.find((c) => c.cartKey === baseKey);
    if (matchingBase) {
      updateCartQuantity(baseKey, -1);
    } else {
      const anyMatch = cart.find((c) => c.item.id === item.id);
      if (anyMatch) {
        updateCartQuantity(anyMatch.cartKey, -1);
      }
    }
  };

  return (
    <div className="pb-12 sm:pb-16">
      {/* Top Bar Header (Matches Reference Back-Arrow + Centered Title Layout) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-between gap-3 py-3 sm:py-4 border-b border-[#DAC29E] mb-4 sm:mb-5"
      >
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => (isItemsView ? resetToDirectory() : router.push("/"))}
            aria-label={isItemsView ? "Back to menu categories" : "Back to home"}
            className="w-10 h-10 rounded-full bg-[#F3E7D2] hover:bg-[#9A5C08] text-[#9A5C08] hover:text-white border border-[#CFAD7C] flex items-center justify-center shadow-xs transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <h1 className="font-serif text-xl sm:text-2xl md:text-[1.75rem] font-extrabold text-[#9A5C08] text-center truncate px-2">
          {activeHeaderTitle}
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          {isItemsView ? (
            <span className="text-xs sm:text-sm font-bold text-[#725738] whitespace-nowrap">
              {filteredItemCount} {filteredItemCount === 1 ? "Item" : "Items"}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setIsMenuCardOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F3E7D2] hover:bg-[#9A5C08] text-[#9A5C08] hover:text-white border border-[#CFAD7C] font-bold text-xs shadow-xs transition cursor-pointer"
              title="View Official QR Print Menu"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect width="18" height="18" x="3" y="3" rx="2" />
                <path d="M3 9h18" />
                <path d="M9 21V9" />
              </svg>
              <span className="hidden sm:inline">QR Print</span>
            </button>
          )}
        </div>
      </motion.div>

      {/* ===================================================================== */}
      {/* STEP 1 VIEW: CATEGORY SELECTION GRID (Matches Screenshot 1 Layout)    */}
      {/* ===================================================================== */}
      {!isItemsView ? (
        <div className="space-y-5">
          {/* Instruction Callout Banner */}
          <div className="rounded-2xl bg-[#F3E7D2]/90 border border-[#CFAD7C] px-4 sm:px-5 py-3 text-xs sm:text-sm font-medium text-[#4E391F] shadow-xs">
            Select a category below to browse items and customize your order.
          </div>

          {/* Group Filter Tabs + Quick Dish Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 md:pb-0">
              {[
                { id: "all" as const, label: `All Menus (${menuCategories.length})` },
                { id: "food" as const, label: "Food & Sides" },
                { id: "drinks" as const, label: "Coffee & Coolers" },
                { id: "desserts" as const, label: "Desserts" },
              ].map((g) => {
                const active = groupFilter === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGroupFilter(g.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition cursor-pointer ${
                      active
                        ? "bg-[#9A5C08] text-white border-[#9A5C08] shadow-xs"
                        : "bg-[#FCF7EC] text-[#4E391F] border-[#CFAD7C] hover:border-[#9A5C08] hover:text-[#9A5C08]"
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-[320px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9A5C08] pointer-events-none" />
              <input
                ref={searchInputRef}
                id="menu-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any dish across menu..."
                className="w-full py-2 pl-10 pr-8 rounded-full border border-[#CFAD7C] bg-[#FCF7EC] focus:bg-white focus:border-[#9A5C08] focus:outline-none text-sm text-[#2A1D0D] placeholder:text-[#725738]"
              />
            </div>
          </div>

          {/* 2-Col Mobile / 4-Col Desktop Category Table Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {directoryCategories.map((cat, idx) => {
              const leadImage =
                cat.items[0]?.image || "/images/items/classic-big-crunch-burger.webp";
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(idx * 0.03, 0.3),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => selectCategory(cat.id)}
                  className="group text-left rounded-xl sm:rounded-2xl bg-white border border-[#CFAD7C]/75 hover:border-[#9A5C08] shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col cursor-pointer"
                >
                  <div className="relative h-28 sm:h-44 lg:h-48 w-full bg-white border-b border-[#DAC29E]/50 overflow-hidden p-1.5 sm:p-3 flex items-center justify-center">
                    <Image
                      src={leadImage}
                      alt={cat.name}
                      fill
                      unoptimized={leadImage.startsWith("data:")}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-contain p-1.5 sm:p-3 group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="px-3 py-2.5 sm:px-4 sm:py-3.5 bg-[#FCF7EC]">
                    <h2 className="font-serif text-[13px] sm:text-base font-bold text-[#2A1D0D] group-hover:text-[#9A5C08] transition-colors truncate">
                      {cat.name}
                    </h2>
                    <p className="text-[11px] sm:text-xs font-medium text-[#725738] mt-0.5">
                      {cat.items.length} {cat.items.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      ) : (
        /* ===================================================================== */
        /* STEP 2 VIEW: SELECTED CATEGORY 4-COL ITEMS GRID (Screenshot 2 Layout) */
        /* ===================================================================== */
        <div className="space-y-6">
          {/* Dietary Filter Bar + Switcher + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 lg:pb-0">
              {[
                {
                  id: "all" as const,
                  label: "All",
                  activeCls: "bg-[#9A5C08] text-white border-[#9A5C08]",
                  dotColor: null,
                },
                {
                  id: "veg" as const,
                  label: "Veg",
                  activeCls: "bg-[#16A34A] text-white border-[#16A34A]",
                  dotColor: "#16A34A",
                },
                {
                  id: "non-veg" as const,
                  label: "Non-Veg",
                  activeCls: "bg-[#DC2626] text-white border-[#DC2626]",
                  dotColor: "#DC2626",
                },
              ].map((pill) => {
                const isSelected = dietaryFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setDietaryFilter(pill.id)}
                    className={`whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      isSelected
                        ? `${pill.activeCls} shadow-xs`
                        : "bg-[#FCF7EC] text-[#2A1D0D] border-[#CFAD7C] hover:border-[#9A5C08]"
                    }`}
                  >
                    {pill.dotColor && (
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: isSelected ? "#FFFFFF" : pill.dotColor,
                        }}
                      />
                    )}
                    <span>{pill.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setBestsellerOnly((prev) => !prev)}
                className={`whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  bestsellerOnly
                    ? "bg-[#9A5C08] text-white border-[#9A5C08] shadow-xs"
                    : "bg-[#FCF7EC] text-[#2A1D0D] border-[#CFAD7C] hover:border-[#9A5C08]"
                }`}
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>House Specials</span>
              </button>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              {/* Quick Category Switcher Dropdown */}
              <div ref={dropdownRef} className="relative w-full sm:w-[220px] z-30">
                <button
                  type="button"
                  onClick={() => setIsCatDropdownOpen((prev) => !prev)}
                  className="w-full flex items-center gap-2 bg-[#FCF7EC] text-[#2A1D0D] border border-[#CFAD7C] hover:border-[#9A5C08] rounded-full px-3.5 py-2 text-xs font-bold transition cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[#9A5C08] shrink-0" />
                  <span className="flex-1 text-left truncate">{activeDropdownLabel}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isCatDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isCatDropdownOpen && (
                    <motion.ul
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute top-[calc(100%+6px)] right-0 w-full sm:w-[270px] max-h-[340px] overflow-y-auto p-1.5 bg-[#FCF7EC] border-2 border-[#CFAD7C] rounded-2xl shadow-2xl z-50"
                    >
                      {dropdownOptions.map((opt) => {
                        const isActive = activeTab === opt.id;
                        return (
                          <li key={opt.id}>
                            <button
                              type="button"
                              onClick={() =>
                                opt.id === "all" ? resetToDirectory() : selectCategory(opt.id)
                              }
                              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-left transition cursor-pointer ${
                                isActive
                                  ? "bg-[#9A5C08] text-white font-bold"
                                  : "text-[#2A1D0D] hover:bg-[#F3E7D2]"
                              }`}
                            >
                              <span className="truncate">{opt.label}</span>
                              <span className="text-[11px] font-bold opacity-85">{opt.count}</span>
                            </button>
                          </li>
                        );
                      })}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>

              {/* Search within or across menu */}
              <div className="relative flex-1 sm:w-[230px]">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#9A5C08] pointer-events-none" />
                <input
                  id="menu-search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search items..."
                  className="w-full py-2 pl-9 pr-8 rounded-full border border-[#CFAD7C] bg-[#FCF7EC] focus:bg-white focus:border-[#9A5C08] focus:outline-none text-xs text-[#2A1D0D] placeholder:text-[#725738]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C4E3C] hover:text-[#111111] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 4-Column Item Card Grid(s) */}
          {displayedCategories.length === 0 ? (
            <div className="text-center py-16 px-6 bg-white rounded-3xl border-2 border-dashed border-[#C9A24B]/60">
              <Search className="w-10 h-10 mx-auto text-[#9A6B14] mb-3" />
              <h3 className="font-serif text-xl text-[#111111] mb-1.5">
                No matching items found
              </h3>
              <p className="text-xs sm:text-sm text-[#5C4E3C] max-w-md mx-auto mb-5">
                Try clearing dietary or search filters, or return to the category directory.
              </p>
              <button
                type="button"
                onClick={resetToDirectory}
                className="px-5 py-2.5 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B] hover:bg-[#9A6B14] hover:text-white text-xs font-bold transition cursor-pointer"
              >
                Back to All Categories
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              {displayedCategories.map((category) => (
                <section key={category.id} className="space-y-4">
                  {displayedCategories.length > 1 && (
                    <div className="flex items-center justify-between border-b border-[#C9A24B]/35 pb-2">
                      <h2 className="font-serif text-lg sm:text-xl font-bold text-[#111111]">
                        {category.name}
                      </h2>
                      <span className="text-xs font-bold text-[#9A6B14]">
                        {category.items.length} {category.items.length === 1 ? "item" : "items"}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                    {category.items.map((item, idx) => {
                      const qty = itemQtyMap.get(item.id) || 0;
                      const isDataUrl = item.image.startsWith("data:");
                      return (
                        <motion.article
                          key={item.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.25,
                            delay: Math.min(idx * 0.03, 0.24),
                          }}
                          className="rounded-xl sm:rounded-2xl bg-white border border-[#C9A24B]/40 hover:border-[#9A6B14] shadow-sm hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between group"
                        >
                          {/* Image Area */}
                          <div
                            onClick={() => setSelectedPreviewItem(item)}
                            className="relative h-32 sm:h-48 lg:h-52 w-full bg-white p-2 sm:p-3 flex items-center justify-center cursor-pointer border-b border-[#C9A24B]/15 overflow-hidden"
                          >
                            {/* Top-Left Veg / Non-Veg Badge */}
                            <span
                              className={`absolute top-2 left-2 sm:top-3 sm:left-3 z-10 inline-flex items-center justify-center w-4 h-4 sm:w-5 sm:h-5 rounded sm:rounded-md bg-white border-[1.5px] shadow-xs ${
                                item.isVeg ? "border-[#16A34A]" : "border-[#DC2626]"
                              }`}
                              title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                            >
                              <span
                                className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                                  item.isVeg ? "bg-[#16A34A]" : "bg-[#DC2626]"
                                }`}
                              />
                            </span>

                            {/* Top-Right Optional Gold Pill */}
                            {item.badge && (
                              <span className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10 px-2 py-0.5 rounded-full bg-[#F3E7D2] text-[#9A5C08] border border-[#CFAD7C] text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shadow-xs max-w-[65%] truncate">
                                {item.badge}
                              </span>
                            )}

                            <Image
                              src={item.image || "/images/cafe7-general-hero.webp"}
                              alt={item.name}
                              fill
                              unoptimized={isDataUrl}
                              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                              className="object-contain p-2 sm:p-3 group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>

                          {/* Card Details */}
                          <div
                            onClick={() => setSelectedPreviewItem(item)}
                            className="p-2.5 sm:p-4 flex-1 flex flex-col cursor-pointer"
                          >
                            <h3 className="font-serif text-[13px] sm:text-[15px] font-bold text-[#2A1D0D] group-hover:text-[#9A5C08] transition-colors leading-snug mb-1">
                              {item.name}
                            </h3>
                            <p className="text-[11px] sm:text-xs text-[#725738] line-clamp-2 leading-relaxed">
                              {item.description ||
                                `Freshly handcrafted ${item.name} made to order at Café 7.`}
                            </p>
                          </div>

                          {/* Price + Square Bronze + Action Footer */}
                          <div className="px-2.5 py-2 sm:px-4 sm:py-3 border-t border-[#DAC29E]/50 bg-[#FCF7EC] flex items-center justify-between gap-2">
                            <span className="font-serif text-sm sm:text-base font-extrabold text-[#9A5C08]">
                              ₹{item.price}
                            </span>

                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  requiresSoftDrinkChoice(item)
                                    ? setSelectedPreviewItem(item)
                                    : addToCart(item)
                                }
                                aria-label={
                                  requiresSoftDrinkChoice(item)
                                    ? `Choose soft drink for ${item.name}`
                                    : `Add ${item.name} to order`
                                }
                                title={
                                  requiresSoftDrinkChoice(item)
                                    ? "Choose Soft Drink Flavor"
                                    : "Add to Bag"
                                }
                                className={
                                  requiresSoftDrinkChoice(item)
                                    ? "px-3 h-8 sm:h-9 rounded-lg sm:rounded-xl bg-[#9A5C08] hover:bg-[#7D4A06] text-white text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 shadow-xs transition cursor-pointer"
                                    : "w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#9A5C08] hover:bg-[#7D4A06] text-white flex items-center justify-center shadow-xs transition cursor-pointer"
                                }
                              >
                                <Plus className="w-3.5 h-3.5" strokeWidth={2.6} />
                                {requiresSoftDrinkChoice(item) && (
                                  <span className="hidden sm:inline">Choose</span>
                                )}
                              </button>
                            ) : (
                              <div className="inline-flex items-center gap-1.5 sm:gap-2 h-8 sm:h-9 px-2 sm:px-2.5 rounded-lg sm:rounded-xl bg-[#9A5C08] text-white border border-[#9A5C08] shadow-xs">
                                <button
                                  type="button"
                                  onClick={() => handleDecrement(item)}
                                  aria-label={`Decrease quantity of ${item.name}`}
                                  className="hover:text-white cursor-pointer"
                                >
                                  <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                </button>
                                <span className="text-xs font-extrabold min-w-[14px] text-center">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requiresSoftDrinkChoice(item)
                                      ? setSelectedPreviewItem(item)
                                      : addToCart(item)
                                  }
                                  aria-label={`Increase quantity of ${item.name}`}
                                  className="hover:text-white cursor-pointer"
                                >
                                  <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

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
          Loading Café 7 Menu...
        </div>
      }
    >
      <MenuCatalogueContent />
    </Suspense>
  );
}
