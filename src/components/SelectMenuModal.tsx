"use client";

import React, { useEffect } from "react";

interface PickerItem {
  catId: string;
  title: string;
  img: string;
}

interface PickerGroup {
  title: string;
  items: PickerItem[];
}

const PICKER_GROUPS: PickerGroup[] = [
  {
    title: "Burgers & Wraps",
    items: [
      { catId: "chicken-crunch-burgers", title: "Chicken Crunch Burgers", img: "classic-big-crunch-burger" },
      { catId: "grilled-chicken-burgers", title: "Grilled Chicken Burgers", img: "signature-grilled-burger" },
      { catId: "veg-burgers", title: "Veg Burgers", img: "panner-burger" },
      { catId: "wraps", title: "Wraps", img: "persian-shawarma-wrap" },
      { catId: "combos", title: "Combos", img: "combo-fries-soft-drink-v2" },
    ],
  },
  {
    title: "Snacks & Fries",
    items: [
      { catId: "appetizers", title: "Appetizers", img: "jalapeno-cheese-poppers" },
      { catId: "chicken-wings", title: "Chicken Wings", img: "volcano-peri-peri-wings" },
      { catId: "chicken-tenders", title: "Chicken Tenders", img: "texas-bbq-tender" },
      { catId: "fries-only", title: "Fries", img: "classic-fries" },
      { catId: "loaded-fries", title: "Loaded Fries", img: "commando-loaded-fries" },
    ],
  },
  {
    title: "Coffee & Drinks",
    items: [
      { catId: "coffee", title: "Hot & Cold Coffee", img: "cappuccino" },
      { catId: "iced-tea", title: "Iced Tea", img: "peach-breeze-iced-tea" },
      { catId: "milk-shakes", title: "Signature Milk Shakes", img: "salted-caramel-shake" },
      { catId: "lemonades", title: "Lemonade", img: "classic-citrus-lemonade" },
      { catId: "mojitos", title: "Mojitos", img: "classic-mint-mojito" },
      { catId: "refreshers", title: "Refreshers", img: "pink-diamond" },
      { catId: "beverages", title: "Beverages", img: "energy-drink" },
    ],
  },
];

interface SelectMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCategory: (catId: string) => void;
}

export default function SelectMenuModal({
  isOpen,
  onClose,
  onSelectCategory,
}: SelectMenuModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-start p-3 sm:p-8 bg-[rgba(236,224,200,0.82)] backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[1100px] flex-1 min-h-0 flex flex-col bg-[#FBF5E6] border border-[rgba(169,116,28,0.55)] rounded-[18px] pt-11 pb-3 px-3 sm:px-8 shadow-[0_24px_60px_rgba(169,116,28,0.25)] mt-4"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mpick-title"
      >
        <h2
          id="mpick-title"
          className="absolute -top-5 left-1/2 -translate-x-1/2 px-10 py-2.5 rounded-full whitespace-nowrap bg-gradient-to-br from-[#F6EBCF] to-[#E9D6A6] text-[#9A6B14] border border-[#C9A24B] font-serif text-base font-bold tracking-[0.06em] shadow-[0_8px_20px_rgba(169,116,28,0.25)]"
        >
          Select Menu
        </h2>

        <div className="flex-1 min-h-0 overflow-y-auto px-1 py-2">
          <button
            type="button"
            onClick={() => {
              onSelectCategory("all");
              onClose();
            }}
            className="w-full flex items-baseline justify-between px-4 py-3 mb-2 rounded-xl bg-[#F3E6C4] border border-[rgba(201,162,75,0.5)] text-[#9A6B14] font-serif font-bold cursor-pointer hover:bg-[#EEDBB0] transition"
          >
            <span>Full Menu</span>
            <small className="font-sans font-medium text-xs text-[#9A6B14]">All dishes</small>
          </button>

          {PICKER_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="mt-5 mb-3 mx-1 font-serif text-base sm:text-xl text-[#9A6B14] font-bold">
                {group.title}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
                {group.items.map((item) => (
                  <button
                    key={item.catId}
                    type="button"
                    onClick={() => {
                      onSelectCategory(item.catId);
                      onClose();
                    }}
                    className="block text-left rounded-xl overflow-hidden bg-[#FFFDF6] text-[#9A6B14] shadow-[0_3px_10px_rgba(169,116,28,0.15)] hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(169,116,28,0.2)] transition cursor-pointer"
                  >
                    <span className="block aspect-[4/3] bg-white">
                      <img
                        src={`/images/items/${item.img}.webp`}
                        alt={item.title}
                        className="w-full h-full object-contain block"
                      />
                    </span>
                    <span className="block px-3.5 py-2.5 sm:py-3 bg-[#F3E6C4] font-bold text-xs sm:text-base leading-tight text-[#9A6B14]">
                      {item.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-3 shrink-0 px-8 py-2.5 rounded-full bg-[#F6EBCF] hover:bg-[#EFDDAE] text-[#9A6B14] border border-[#C9A24B] font-bold text-sm cursor-pointer transition"
      >
        Close
      </button>
    </div>
  );
}
