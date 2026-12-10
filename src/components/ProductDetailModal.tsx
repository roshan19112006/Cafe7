"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  MenuItem,
  EXTRAS,
  SOFT_DRINK_OPTIONS,
  requiresSoftDrinkChoice,
} from "@/data/menu";
import { X, Plus, Flame, ExternalLink, Check, GlassWater } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ComboOption {
  id: string;
  name: string;
  price: number;
  image: string;
  includes: string;
}

const COMBO_OPTIONS: ComboOption[] = [
  {
    id: "co-1",
    name: "Fries + Any Soft Drink",
    price: 159,
    image: "/images/items/combo-fries-soft-drink.webp",
    includes: "Golden Crisp Fries (Regular) • Chilled Soft Drink (Choose below)",
  },
  {
    id: "co-2",
    name: "Fries + Any Refreshers",
    price: 199,
    image: "/images/items/combo-fries-refreshers.webp",
    includes: "Golden Crisp Fries (Regular) • Sparkling House Refresher",
  },
  {
    id: "co-3",
    name: "Fries + Lemonade",
    price: 209,
    image: "/images/items/combo-fries-lemonade.webp",
    includes: "Golden Crisp Fries (Regular) • Fresh-Squeezed Lemonade",
  },
];

const DRINK_OR_COMBO_CATEGORIES = [
  "hot-cold-coffee",
  "iced-tea",
  "signature-milk-shakes",
  "lemonades",
  "refreshers",
  "mojitos",
  "beverages",
  "ice-cream-delights",
  "brownie-sundaes",
  "cheesecake-bites",
  "combos",
];

interface ProductDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddConfiguredToCart: (item: MenuItem, extrasTotal: number, labelSuffix?: string) => void;
}

export default function ProductDetailModal({
  item,
  onClose,
  onAddConfiguredToCart,
}: ProductDetailModalProps) {
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [selectedComboId, setSelectedComboId] = useState<string | null>(null);
  const [selectedSoftDrink, setSelectedSoftDrink] = useState<string>(SOFT_DRINK_OPTIONS[0]);

  useEffect(() => {
    setSelectedExtras([]);
    setSelectedComboId(null);
    setSelectedSoftDrink(SOFT_DRINK_OPTIONS[0]);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);

  const isDrinkOrCombo = item ? DRINK_OR_COMBO_CATEGORIES.includes(item.category) : false;
  const isBurgerOrWrap = item
    ? item.category.toLowerCase().includes("burger") ||
      item.category.toLowerCase().includes("wrap")
    : false;
  const needsSoftDrinkSelector = item ? requiresSoftDrinkChoice(item) : false;

  const extrasTotal = EXTRAS.filter((e) => selectedExtras.includes(e.id)).reduce(
    (sum, e) => sum + e.price,
    0
  );
  const activeCombo = COMBO_OPTIONS.find((c) => c.id === selectedComboId) || null;
  const comboPrice = activeCombo ? activeCombo.price : 0;
  const finalPrice = (item?.price ?? 0) + extrasTotal + comboPrice;

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAdd = () => {
    if (!item) return;
    const parts: string[] = [];
    if (needsSoftDrinkSelector) {
      parts.push(selectedSoftDrink);
    }
    EXTRAS.forEach((e) => {
      if (selectedExtras.includes(e.id)) parts.push(e.name);
    });
    if (activeCombo) {
      if (activeCombo.id === "co-1") {
        parts.push(`Combo: ${activeCombo.name} - ${selectedSoftDrink}`);
      } else {
        parts.push(`Combo: ${activeCombo.name}`);
      }
    }
    const suffix = parts.length > 0 ? ` (${parts.join(", ")})` : "";

    onAddConfiguredToCart(item, extrasTotal + comboPrice, suffix);
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="product-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="bg-white w-full max-w-[680px] max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] border-2 border-[#CFAD7C] shadow-[0_24px_60px_rgba(42,29,13,0.35)] relative"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-9 h-9 rounded-full bg-[#F3E7D2] text-[#9A5C08] border border-[#CFAD7C] hover:bg-[#9A5C08] hover:text-white flex items-center justify-center transition cursor-pointer z-10"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Product Media */}
            <div className="relative w-full h-[215px] sm:h-[300px] bg-white border-b border-[#DAC29E]/60 flex items-center justify-center pt-12 sm:pt-14 pb-4 px-5">
              <div className="absolute top-4 left-4 right-14 flex flex-wrap items-center gap-1.5 z-10">
                <span className={`dietary-tag ${item.isVeg ? "veg" : "non-veg"}`} />
                {item.badge && (
                  <span className="rounded-full bg-[#F3E7D2] border border-[#CFAD7C] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#9A5C08] shadow-xs">
                    {item.badge}
                  </span>
                )}
                {item.isSpicy && (
                  <span className="rounded-full bg-[#DC2626] px-2.5 py-1 text-[10px] font-bold uppercase text-white shadow-xs inline-flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    <span>Spicy</span>
                  </span>
                )}
                {item.pieces && (
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#2A1D0D] border border-[#CFAD7C]">
                    {item.pieces}
                  </span>
                )}
              </div>

              <div className="relative w-full h-full">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  unoptimized={item.image.startsWith("data:")}
                  className="object-contain drop-shadow-md"
                  priority
                />
              </div>
            </div>

            {/* Product Content */}
            <div className="p-5 sm:p-8 bg-[#FCF7EC]">
              <span className="inline-block text-xs font-extrabold uppercase tracking-[0.1em] text-[#9A5C08] mb-2">
                {item.category}
              </span>

              <div className="flex items-start justify-between gap-4 mb-3">
                <h3 className="font-serif text-2xl sm:text-[1.85rem] font-extrabold text-[#2A1D0D] leading-tight tracking-[-0.02em]">
                  {item.name}
                </h3>
                <span className="font-sans text-2xl sm:text-[1.85rem] font-extrabold text-[#9A5C08] whitespace-nowrap">
                  ₹{item.price}
                </span>
              </div>

              <p className="text-sm sm:text-[0.95rem] text-[#4E391F] leading-relaxed mb-6">
                {item.description ||
                  "Prepared hot to order with clean kitchen prep, bold seasoning, and fresh ingredients."}
              </p>

              {/* Soft Drink Brand / Flavor Chooser */}
              {needsSoftDrinkSelector && (
                <div className="bg-white border-2 border-[#CFAD7C] rounded-2xl p-4 sm:p-5 mb-5 shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-[#9A5C08]">
                      <GlassWater className="w-4 h-4 text-[#9A5C08]" />
                      <span>Choose Your Soft Drink</span>
                    </div>
                    <span className="text-[11px] font-bold text-[#725738]">
                      Selected: <strong className="text-[#9A5C08]">{selectedSoftDrink}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SOFT_DRINK_OPTIONS.map((drink) => {
                      const isChosen = selectedSoftDrink === drink;
                      return (
                        <button
                          key={drink}
                          type="button"
                          onClick={() => setSelectedSoftDrink(drink)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition flex items-center justify-between gap-1.5 cursor-pointer ${
                            isChosen
                              ? "bg-[#9A5C08] text-white border-[#9A5C08] shadow-xs"
                              : "bg-[#FCF7EC] text-[#2A1D0D] border-[#CFAD7C]/80 hover:border-[#9A5C08] hover:bg-[#F3E7D2]"
                          }`}
                        >
                          <span className="truncate">{drink}</span>
                          {isChosen && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Available Custom Add-ons (for food items) */}
              {!isDrinkOrCombo && (
                <div className="bg-white border border-[#CFAD7C] rounded-2xl p-4 sm:p-5 mb-5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-[#2A1D0D] mb-3">
                    <Plus className="w-3.5 h-3.5 text-[#9A5C08]" />
                    <span>Customize with Add-ons</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {EXTRAS.map((extra) => {
                      const checked = selectedExtras.includes(extra.id);
                      return (
                        <label
                          key={extra.id}
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FCF7EC] hover:bg-[#F3E7D2] border border-[#CFAD7C]/60 cursor-pointer transition"
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleExtra(extra.id)}
                              className="w-4 h-4 accent-[#9A5C08] cursor-pointer"
                            />
                            <span className="text-sm font-semibold text-[#2A1D0D]">
                              {extra.name}
                            </span>
                          </div>
                          <span className="text-sm font-bold text-[#9A5C08]">
                            +₹{extra.price}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Make It A Combo (for Burgers & Wraps) */}
              {isBurgerOrWrap && (
                <div className="bg-[#F3E7D2] border border-[#CFAD7C] rounded-[20px] p-4 sm:p-5 mb-5">
                  <div className="mb-3">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-[#2A1D0D]">
                      <Plus className="w-3.5 h-3.5 text-[#9A5C08]" />
                      <span>TURN IT INTO A MEAL COMBO</span>
                    </div>
                    <p className="text-xs text-[#5C4326] mt-1">
                      Pair your burger or wrap with hot fries and a chilled drink.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {COMBO_OPTIONS.map((combo) => {
                      const isSelected = selectedComboId === combo.id;
                      return (
                        <div
                          key={combo.id}
                          onClick={() =>
                            setSelectedComboId(isSelected ? null : combo.id)
                          }
                          className={`flex flex-col gap-2.5 rounded-2xl p-3.5 border-[1.5px] cursor-pointer transition ${
                            isSelected
                              ? "bg-white border-[#9A5C08] ring-2 ring-[#CFAD7C]/60"
                              : "bg-white border-[#CFAD7C]/60 hover:border-[#9A5C08]"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={combo.image}
                              alt={combo.name}
                              className="w-12 h-12 rounded-xl object-cover bg-white border border-[#CFAD7C]/50 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h5 className="font-serif text-sm font-bold text-[#2A1D0D]">
                                {combo.name}
                              </h5>
                              <p className="text-xs text-[#5C4326] mt-0.5">
                                {combo.includes}
                              </p>
                            </div>
                          </div>

                          {/* Inline Soft Drink Chooser when Fries + Any Soft Drink Combo is selected */}
                          {isSelected && combo.id === "co-1" && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="pt-2 border-t border-[#CFAD7C]/40"
                            >
                              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#9A5C08] mb-2">
                                Pick your Soft Drink:
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {SOFT_DRINK_OPTIONS.map((drink) => {
                                  const activeDrink = selectedSoftDrink === drink;
                                  return (
                                    <button
                                      key={drink}
                                      type="button"
                                      onClick={() => setSelectedSoftDrink(drink)}
                                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                                        activeDrink
                                          ? "bg-[#9A5C08] text-white border-[#9A5C08]"
                                          : "bg-[#FCF7EC] text-[#2A1D0D] border-[#CFAD7C] hover:border-[#9A5C08]"
                                      }`}
                                    >
                                      {drink}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-2 border-t border-black/6">
                            <div>
                              <span className="block text-[10px] uppercase tracking-wider text-[#725738] font-semibold">
                                Upgrade Price
                              </span>
                              <span className="text-base font-extrabold text-[#9A5C08]">
                                +₹{combo.price}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedComboId(isSelected ? null : combo.id);
                              }}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                                isSelected
                                  ? "bg-[#9A5C08] text-white border-[#9A5C08]"
                                  : "bg-[#FCF7EC] text-[#9A5C08] border-[#CFAD7C] hover:bg-[#9A5C08] hover:text-white"
                              }`}
                            >
                              {isSelected ? "✓ Paired" : "+ Add Pairing"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Price Breakdown */}
              {(extrasTotal > 0 || comboPrice > 0) && (
                <div className="bg-white border border-[#CFAD7C] rounded-2xl p-4 mb-5 flex flex-col gap-1.5 text-sm">
                  <div className="flex justify-between text-[#4E391F]">
                    <span>{item.name}</span>
                    <span className="font-semibold text-[#2A1D0D]">₹{item.price}</span>
                  </div>
                  {extrasTotal > 0 && (
                    <div className="flex justify-between text-[#4E391F]">
                      <span>Custom Add-ons</span>
                      <span className="font-semibold text-[#2A1D0D]">+₹{extrasTotal}</span>
                    </div>
                  )}
                  {comboPrice > 0 && activeCombo && (
                    <div className="flex justify-between text-[#4E391F]">
                      <span>
                        Combo ({activeCombo.name}
                        {activeCombo.id === "co-1" ? ` • ${selectedSoftDrink}` : ""})
                      </span>
                      <span className="font-semibold text-[#2A1D0D]">+₹{comboPrice}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-extrabold text-base pt-2 border-t border-[#CFAD7C]/50 text-[#2A1D0D]">
                    <span>Total</span>
                    <span className="text-[#9A5C08] text-lg">₹{finalPrice}</span>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="w-full py-3.5 px-6 rounded-full bg-[#9A5C08] hover:bg-[#7D4A06] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {needsSoftDrinkSelector
                      ? `Add ${selectedSoftDrink} • ₹${finalPrice}`
                      : `Add to Bag • ₹${finalPrice}`}
                  </span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href="https://www.swiggy.com/city/chennai/cafe-7-porur-rest1425555"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-full bg-[#FC8019] hover:bg-[#E66F0C] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <span>Order on Swiggy</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                  <a
                    href="https://www.zomato.com/chennai/cafe-7-valasaravakkam/order"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-full bg-[#E23744] hover:bg-[#C82333] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition"
                  >
                    <span>Order on Zomato</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
