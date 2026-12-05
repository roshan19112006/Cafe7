"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useCart } from "@/context/CartContext";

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
  const { menuCategories } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const totalCount = menuCategories.reduce((sum, c) => sum + c.items.length, 0);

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
            className="relative w-full max-w-[1100px] flex-1 min-h-0 flex flex-col bg-[#F7F1E2] border-2 border-[#C9A24B] rounded-[26px] pt-11 pb-3 px-3 sm:px-8 shadow-[0_28px_70px_rgba(0,0,0,0.45)] mt-4"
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
              className="absolute -top-5 left-1/2 -translate-x-1/2 px-9 py-2.5 rounded-full whitespace-nowrap bg-[#111111] text-[#F4D27B] border-2 border-[#C9A24B] font-serif text-base font-bold tracking-[0.04em] shadow-lg"
            >
              Choose Category
            </motion.h2>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close category menu"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 w-9 h-9 rounded-full bg-[#111111] hover:bg-[#9A6B14] text-[#F4D27B] hover:text-white border border-[#C9A24B] flex items-center justify-center transition cursor-pointer z-20 shadow-xs"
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
                className="w-full flex items-baseline justify-between px-4 py-3.5 mb-4 rounded-2xl bg-[#111111] text-[#F4D27B] border border-[#C9A24B] font-serif font-bold cursor-pointer hover:bg-[#9A6B14] hover:text-white transition"
              >
                <span>View Complete Menu</span>
                <small className="font-sans font-semibold text-xs text-white/90">
                  All {menuCategories.length} categories • {totalCount} items
                </small>
              </motion.button>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {menuCategories.map((cat, idx) => {
                  const previewImg = cat.items[0]?.image || "/images/items/classic-big-crunch-burger.webp";
                  return (
                    <motion.button
                      key={cat.id}
                      type="button"
                      initial={{ opacity: 0, y: 14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: Math.min(0.06 + idx * 0.025, 0.35),
                        duration: 0.28,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        onClose();
                      }}
                      className="block text-left rounded-2xl overflow-hidden bg-white text-[#111111] border border-[#C9A24B]/60 shadow-xs hover:shadow-lg hover:border-[#9A6B14] transition-all cursor-pointer"
                    >
                      <span className="block aspect-[4/3] bg-white">
                        <img
                          src={previewImg}
                          alt={cat.name}
                          className="w-full h-full object-contain p-1.5 block"
                        />
                      </span>
                      <span className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#F4E8C9] border-t border-[#C9A24B]/30 font-bold text-xs sm:text-sm leading-tight text-[#111111]">
                        <span className="truncate">{cat.name}</span>
                        <span className="text-[10px] font-extrabold text-[#9A6B14] shrink-0">
                          {cat.items.length}
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>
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
            className="mt-3 shrink-0 px-8 py-2.5 rounded-full bg-[#111111] hover:bg-[#9A6B14] text-[#F4D27B] hover:text-white border border-[#C9A24B] font-bold text-sm shadow-lg cursor-pointer transition"
          >
            Close
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
