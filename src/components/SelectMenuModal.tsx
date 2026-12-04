"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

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

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="select-menu-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-start p-3 sm:p-8 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="relative w-full max-w-[1100px] flex-1 min-h-0 flex flex-col bg-[#F6F4F0] border border-white/20 rounded-[26px] pt-11 pb-3 px-3 sm:px-8 shadow-[0_28px_70px_rgba(0,0,0,0.45)] mt-4"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mpick-title"
          >
            <motion.h2
              id="mpick-title"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -top-5 left-1/2 -translate-x-1/2 px-9 py-2.5 rounded-full whitespace-nowrap bg-[#171311] text-white border border-white/15 font-serif text-base font-bold tracking-[0.04em] shadow-lg"
            >
              Choose Category
            </motion.h2>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close category menu"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 w-9 h-9 rounded-full bg-[#ECE7DF] hover:bg-[#E85D2A] text-[#171311] hover:text-white flex items-center justify-center transition cursor-pointer z-20 shadow-xs"
            >
              <X className="w-4 h-4" strokeWidth={2.4} />
            </button>

            <div className="flex-1 min-h-0 overflow-y-auto px-1 py-2">
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.25 }}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => {
                  onSelectCategory("all");
                  onClose();
                }}
                className="w-full flex items-baseline justify-between px-4 py-3.5 mb-2 rounded-2xl bg-[#171311] text-white font-serif font-bold cursor-pointer hover:bg-[#E85D2A] transition"
              >
                <span>View Complete Menu</span>
                <small className="font-sans font-semibold text-xs text-white/80">All 14 sections</small>
              </motion.button>

              {PICKER_GROUPS.map((group, gIdx) => (
                <div key={group.title}>
                  <motion.h3
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + gIdx * 0.06, duration: 0.28 }}
                    className="mt-5 mb-3 mx-1 font-serif text-base sm:text-xl text-[#171311] font-extrabold"
                  >
                    {group.title}
                  </motion.h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-5">
                    {group.items.map((item, iIdx) => (
                      <motion.button
                        key={item.catId}
                        type="button"
                        initial={{ opacity: 0, y: 16, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          delay: Math.min(0.12 + (gIdx * 3 + iIdx) * 0.03, 0.45),
                          duration: 0.3,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          onSelectCategory(item.catId);
                          onClose();
                        }}
                        className="block text-left rounded-2xl overflow-hidden bg-white text-[#171311] border border-black/8 shadow-xs hover:shadow-lg hover:border-[#E85D2A]/40 transition-all cursor-pointer"
                      >
                        <span className="block aspect-[4/3] bg-[#FAF9F6]">
                          <img
                            src={`/images/items/${item.img}.webp`}
                            alt={item.title}
                            className="w-full h-full object-contain block"
                          />
                        </span>
                        <span className="block px-3.5 py-2.5 sm:py-3 bg-[#ECE7DF] font-bold text-xs sm:text-sm leading-tight text-[#171311]">
                          {item.title}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ delay: 0.16, duration: 0.25 }}
            whileTap={{ scale: 0.96 }}
            onClick={onClose}
            className="mt-3 shrink-0 px-8 py-2.5 rounded-full bg-white hover:bg-[#E85D2A] text-[#171311] hover:text-white font-bold text-sm shadow-lg cursor-pointer transition"
          >
            Close Picker
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
