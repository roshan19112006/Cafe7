"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { MenuItem, EXTRAS } from "@/data/menu";
import { X, Plus, Flame, ExternalLink } from "lucide-react";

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
    image: "/images/items/combo-fries-soft-drink-v2.webp",
    includes: "Golden Crispy Fries (Regular) • Choice of Chilled Soft Drink",
  },
  {
    id: "co-2",
    name: "Fries + Any Refreshers",
    price: 199,
    image: "/images/items/combo-fries-refreshers.png",
    includes: "Golden Crispy Fries (Regular) • Any Artisanal Refresher",
  },
  {
    id: "co-3",
    name: "Fries + Lemonade",
    price: 209,
    image: "/images/items/combo-fries-lemonade.png",
    includes: "Golden Crispy Fries (Regular) • Freshly Squeezed Zesty Lemonade",
  },
];

const DRINK_OR_COMBO_CATEGORIES = [
  "Hot & Cold Coffee",
  "Iced Tea",
  "Signature Milk Shakes",
  "Lemonades",
  "Refreshers",
  "Mojitos",
  "Beverages",
  "Combos",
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

  useEffect(() => {
    setSelectedExtras([]);
    setSelectedComboId(null);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isDrinkOrCombo = DRINK_OR_COMBO_CATEGORIES.includes(item.category);
  const isBurgerOrWrap =
    item.category.toLowerCase().includes("burger") ||
    item.category.toLowerCase().includes("wrap");

  const extrasTotal = EXTRAS.filter((e) => selectedExtras.includes(e.id)).reduce(
    (sum, e) => sum + e.price,
    0
  );
  const activeCombo = COMBO_OPTIONS.find((c) => c.id === selectedComboId) || null;
  const comboPrice = activeCombo ? activeCombo.price : 0;
  const finalPrice = item.price + extrasTotal + comboPrice;

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAdd = () => {
    const parts: string[] = [];
    EXTRAS.forEach((e) => {
      if (selectedExtras.includes(e.id)) parts.push(e.name);
    });
    if (activeCombo) parts.push(`Combo: ${activeCombo.name}`);
    const suffix = parts.length > 0 ? ` (${parts.join(", ")})` : "";

    onAddConfiguredToCart(item, extrasTotal + comboPrice, suffix);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-[rgba(236,224,200,0.82)] backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-[680px] max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-9 h-9 rounded-full bg-[#F3E6C4] border border-[rgba(216,168,88,0.3)] flex items-center justify-center text-[#9A6B14] hover:bg-[#D48006] hover:text-white transition cursor-pointer z-10"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Product Media */}
        <div className="relative w-full h-[215px] sm:h-[300px] bg-white border-b border-[rgba(169,116,28,0.08)] flex items-center justify-center pt-12 sm:pt-14 pb-4 px-5">
          <div className="absolute top-4 left-4 right-14 flex flex-wrap items-center gap-1.5 z-10">
            <span className={`dietary-tag ${item.isVeg ? "veg" : "non-veg"}`} />
            {item.badge && (
              <span className="rounded-full bg-[#D48006] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-white shadow-xs">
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
              <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#111111] border border-[rgba(169,116,28,0.2)]">
                {item.pieces}
              </span>
            )}
          </div>

          <div className="relative w-full h-full">
            <Image
              src={item.image}
              alt={item.name}
              fill
              className="object-contain drop-shadow-md"
              priority
            />
          </div>
        </div>

        {/* Product Content */}
        <div className="p-5 sm:p-8">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.08em] text-[#D48006] mb-2">
            {item.category}
          </span>

          <div className="flex items-start justify-between gap-4 mb-3">
            <h3 className="font-serif text-2xl sm:text-[1.85rem] font-extrabold text-[#9A6B14] leading-tight tracking-[-0.02em]">
              {item.name}
            </h3>
            <span className="font-sans text-2xl sm:text-[1.85rem] font-extrabold text-[#D48006] whitespace-nowrap">
              ₹{item.price}
            </span>
          </div>

          <p className="text-sm sm:text-[0.95rem] text-[#111111] leading-relaxed mb-6">
            {item.description ||
              "Prepared fresh on order with authentic recipes and premium ingredients."}
          </p>

          {/* Available Custom Add-ons (for food items) */}
          {!isDrinkOrCombo && (
            <div className="bg-[#FFF8E1] border border-[rgba(169,116,28,0.15)] rounded-[14px] p-4 sm:p-5 mb-5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.05em] text-[#111111] mb-3">
                <Plus className="w-3.5 h-3.5 text-[#D48006]" />
                <span>Available Custom Add-ons</span>
              </div>
              <div className="flex flex-col gap-2">
                {EXTRAS.map((extra) => {
                  const checked = selectedExtras.includes(extra.id);
                  return (
                    <label
                      key={extra.id}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#FBF3E0] hover:bg-[#EED7B8] border border-[rgba(169,116,28,0.12)] cursor-pointer transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleExtra(extra.id)}
                          className="w-4 h-4 accent-[#D48006] cursor-pointer"
                        />
                        <span className="text-sm font-semibold text-[#26221D]">
                          {extra.name}
                        </span>
                      </div>
                      <span className="text-sm font-bold text-[#D48006]">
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
            <div className="bg-[#FFF8E1] border-[1.5px] border-[rgba(212,128,6,0.32)] rounded-[20px] p-4 sm:p-5 mb-5">
              <div className="mb-3">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.05em] text-[#111111]">
                  <Plus className="w-3.5 h-3.5 text-[#D48006]" />
                  <span>MAKE IT A COMBO!</span>
                </div>
                <p className="text-xs text-[#9A6B14] mt-1">
                  Complete your meal with our delicious combos.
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
                      className={`flex flex-col gap-2.5 rounded-[14px] p-3.5 border-[1.5px] cursor-pointer transition ${
                        isSelected
                          ? "bg-[#FFF8E1] border-[#D48006] ring-2 ring-[#D48006]/25"
                          : "bg-white border-[rgba(169,116,28,0.14)] hover:border-[#D48006]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={combo.image}
                          alt={combo.name}
                          className="w-12 h-12 rounded-lg object-cover bg-[#FBF3E0] border border-[rgba(169,116,28,0.1)] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-serif text-sm font-bold text-[#26221D]">
                            {combo.name}
                          </h5>
                          <p className="text-xs text-[#9A6B14] mt-0.5">
                            {combo.includes}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-[rgba(169,116,28,0.08)]">
                        <div>
                          <span className="block text-[10px] uppercase tracking-wider text-[#9A6B14] font-semibold">
                            Combo Price
                          </span>
                          <span className="text-base font-extrabold text-[#D48006]">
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
                              ? "bg-[#D48006] text-white border-[#D48006]"
                              : "bg-[#FBF3E0] text-[#111111] border-[rgba(212,128,6,0.35)] hover:bg-[#D48006] hover:text-white"
                          }`}
                        >
                          {isSelected ? "✓ Added" : "+ Add Combo"}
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
            <div className="bg-[#FBF3E0] border border-[rgba(169,116,28,0.12)] rounded-[14px] p-4 mb-5 flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between text-[#111111]">
                <span>{item.name}</span>
                <span className="font-semibold">₹{item.price}</span>
              </div>
              {extrasTotal > 0 && (
                <div className="flex justify-between text-[#111111]">
                  <span>Custom Add-ons</span>
                  <span className="font-semibold">+₹{extrasTotal}</span>
                </div>
              )}
              {comboPrice > 0 && activeCombo && (
                <div className="flex justify-between text-[#111111]">
                  <span>Combo ({activeCombo.name})</span>
                  <span className="font-semibold">+₹{comboPrice}</span>
                </div>
              )}
              <div className="flex justify-between font-extrabold text-base pt-2 border-t border-[rgba(169,116,28,0.15)] text-[#111111]">
                <span>Total</span>
                <span className="text-[#D48006] text-lg">₹{finalPrice}</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleAdd}
              className="w-full py-3.5 px-6 rounded-full bg-gradient-to-br from-[#D48006] to-[#B06800] hover:from-[#E58D07] hover:to-[#C47500] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(212,128,6,0.3)] transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add to Order • ₹{finalPrice}</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="https://www.swiggy.com/city/chennai/cafe-7-porur-rest1425555"
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-4 rounded-full bg-[#FC8019] hover:bg-[#E66F0C] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition"
              >
                <span>Order on Swiggy</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
              <a
                href="https://www.zomato.com/chennai/cafe-7-valasaravakkam/order"
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-4 rounded-full bg-[#E23744] hover:bg-[#C82333] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition"
              >
                <span>Order on Zomato</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
