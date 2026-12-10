"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  Offer,
  STORAGE_KEY_AUTH,
  saveOfferToServer,
  deleteOfferFromServer,
  deleteAllOffersFromServer,
  compressImageFile,
} from "@/data/offers";
import { MENU_CATEGORIES, MenuItem } from "@/data/menu";
import { CustomCategoryMeta, MenuOverridesState } from "@/data/menu-overrides";
import { StoreHoursSettings, StoreStatusMode } from "@/data/settings";
import { useCart } from "@/context/CartContext";
import {
  Lock,
  Upload,
  Trash2,
  Plus,
  CheckCircle2,
  X,
  Image as ImageIcon,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  LogOut,
  Clock,
  UtensilsCrossed,
  Pencil,
  RotateCcw,
  FolderPlus,
  Search,
  Sparkles,
  Tag,
} from "lucide-react";

interface AdminManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onOffersChange?: (offers?: Offer[]) => void;
}

type AdminTab = "menu" | "hours" | "upload" | "manage";
type MenuSubMode = "edit" | "add";

const STATUS_MODE_OPTIONS: {
  value: StoreStatusMode;
  label: string;
  helper: string;
}[] = [
  { value: "regular", label: "Regular Hours", helper: "Standard daily café schedule" },
  { value: "extended", label: "Extended Hours", helper: "Open late for special occasions" },
  { value: "early-close", label: "Closing Early", helper: "Shorter hours for today" },
  { value: "closed", label: "Closed Temporarily", helper: "Special holiday / private event" },
];

const HOURS_PRESETS: {
  label: string;
  daysLabel: string;
  regularHours: string;
  weekendDaysLabel: string;
  weekendHours: string;
  statusMode: StoreStatusMode;
  specialNotice: string;
}[] = [
  {
    label: "Regular Café Schedule",
    daysLabel: "Sun – Wed",
    regularHours: "10:00 AM – 10:00 PM",
    weekendDaysLabel: "Thu, Fri & Sat",
    weekendHours: "10:00 AM – 12:00 AM (Midnight)",
    statusMode: "regular",
    specialNotice: "",
  },
  {
    label: "Extended Late (All Days 12 AM)",
    daysLabel: "Sun – Wed",
    regularHours: "10:00 AM – 12:00 AM (Midnight)",
    weekendDaysLabel: "Thu, Fri & Sat",
    weekendHours: "10:00 AM – 12:00 AM (Midnight)",
    statusMode: "extended",
    specialNotice: "Extended midnight hours today for special occasion!",
  },
  {
    label: "Early Close (10 AM – 8 PM)",
    daysLabel: "Sun – Wed",
    regularHours: "10:00 AM – 8:00 PM",
    weekendDaysLabel: "Thu, Fri & Sat",
    weekendHours: "10:00 AM – 8:00 PM",
    statusMode: "early-close",
    specialNotice: "Closing early at 8:00 PM today.",
  },
  {
    label: "Closed Today",
    daysLabel: "Sun – Wed",
    regularHours: "10:00 AM – 10:00 PM",
    weekendDaysLabel: "Thu, Fri & Sat",
    weekendHours: "10:00 AM – 12:00 AM (Midnight)",
    statusMode: "closed",
    specialNotice: "Closed today for a special occasion. See you tomorrow!",
  },
];

function slugifyCategory(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `category-${Date.now()}`
  );
}

export default function AdminManager({ isOpen, onClose, onOffersChange }: AdminManagerProps) {
  const {
    offers,
    setOffers,
    refreshOffers,
    storeHours,
    updateStoreHours,
    menuCategories,
    menuOverrides,
    updateMenuOverrides,
  } = useCart();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<AdminTab>("menu");
  const [toastMsg, setToastMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // ---------------- Offers State ----------------
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [badge, setBadge] = useState("Special Offer");
  const [validTill, setValidTill] = useState("");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ---------------- Operating Hours State ----------------
  const [hoursForm, setHoursForm] = useState<StoreHoursSettings>(storeHours);
  const [isSavingHours, setIsSavingHours] = useState(false);

  // ---------------- Menu Editor State ----------------
  const [menuSubMode, setMenuSubMode] = useState<MenuSubMode>("edit");
  const [editorCatFilter, setEditorCatFilter] = useState<string>("all");
  const [editorSearch, setEditorSearch] = useState<string>("");
  const [selectedItemId, setSelectedItemId] = useState<string>("");
  const [isSavingMenu, setIsSavingMenu] = useState(false);

  // Edit existing item form
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editBadge, setEditBadge] = useState("");
  const [editPieces, setEditPieces] = useState("");
  const [editIsVeg, setEditIsVeg] = useState(true);
  const [editIsSpicy, setEditIsSpicy] = useState(false);
  const [editImage, setEditImage] = useState("");
  const editImageInputRef = useRef<HTMLInputElement>(null);

  // Add new item / category form
  const [useNewCategory, setUseNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");
  const [targetExistingCat, setTargetExistingCat] = useState("");
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemDesc, setNewItemDesc] = useState("");
  const [newItemBadge, setNewItemBadge] = useState("");
  const [newItemPieces, setNewItemPieces] = useState("");
  const [newItemIsVeg, setNewItemIsVeg] = useState(true);
  const [newItemIsSpicy, setNewItemIsSpicy] = useState(false);
  const [newItemImage, setNewItemImage] = useState("/images/cafe7-general-hero.webp");
  const newItemImageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedAuth = sessionStorage.getItem(STORAGE_KEY_AUTH);
      if (savedAuth === "authenticated") {
        setIsAuthenticated(true);
      }
    }
  }, []);

  useEffect(() => {
    setHoursForm(storeHours);
  }, [storeHours]);

  useEffect(() => {
    if (!targetExistingCat && menuCategories.length > 0) {
      setTargetExistingCat(menuCategories[0].id);
    }
  }, [menuCategories, targetExistingCat]);

  const showToast = (type: "success" | "error", text: string) => {
    setToastMsg({ type, text });
    setTimeout(() => setToastMsg(null), 4000);
  };

  // All flattened active items
  const allActiveItems = useMemo(() => {
    return menuCategories.flatMap((cat) =>
      cat.items.map((item) => ({ ...item, _categoryName: cat.name }))
    );
  }, [menuCategories]);

  // Base item lookup for checking overrides/deleted defaults
  const baseItemById = useMemo(() => {
    const map = new Map<string, MenuItem>();
    for (const cat of MENU_CATEGORIES) {
      for (const item of cat.items) {
        map.set(item.id, item);
      }
    }
    return map;
  }, []);

  const filteredItems = useMemo(() => {
    const q = editorSearch.trim().toLowerCase();
    return allActiveItems.filter((item) => {
      const catMatch = editorCatFilter === "all" || item.category === editorCatFilter;
      const searchMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item._categoryName.toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [allActiveItems, editorCatFilter, editorSearch]);

  const deletedBaseItems = useMemo(() => {
    const delSet = new Set(menuOverrides.deletedIds || []);
    const list: MenuItem[] = [];
    for (const cat of MENU_CATEGORIES) {
      for (const item of cat.items) {
        if (delSet.has(item.id)) list.push(item);
      }
    }
    return list;
  }, [menuOverrides.deletedIds]);

  const selectedItem = useMemo(
    () => allActiveItems.find((i) => i.id === selectedItemId) || null,
    [allActiveItems, selectedItemId]
  );

  const populateEditForm = (item: MenuItem) => {
    setSelectedItemId(item.id);
    setEditName(item.name);
    setEditPrice(String(item.price));
    setEditCategory(item.category);
    setEditDescription(item.description || "");
    setEditBadge(item.badge || "");
    setEditPieces(item.pieces || "");
    setEditIsVeg(item.isVeg);
    setEditIsSpicy(Boolean(item.isSpicy));
    setEditImage(item.image || "");
  };

  // Auto-select first item if current selection disappears
  useEffect(() => {
    if (menuSubMode === "edit" && filteredItems.length > 0) {
      const stillVisible = filteredItems.some((i) => i.id === selectedItemId);
      if (!stillVisible) {
        populateEditForm(filteredItems[0]);
      }
    }
  }, [filteredItems, menuSubMode, selectedItemId]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPass = password.trim();
    const cleanUser = username.trim().toLowerCase();

    if (cleanUser === "cafe7" && cleanPass === "Cafe7$6688") {
      setIsAuthenticated(true);
      setAuthError("");
      sessionStorage.setItem(STORAGE_KEY_AUTH, "authenticated");
    } else {
      setAuthError("Invalid username or password.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem(STORAGE_KEY_AUTH);
    setPassword("");
  };

  // ---------------- Menu Editor Actions ----------------
  const handleEditImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("error", "Image file must be under 5MB.");
      return;
    }
    try {
      const compressed = await compressImageFile(file, 650, 0.72);
      setEditImage(compressed);
    } catch {
      showToast("error", "Could not process selected image.");
    }
  };

  const handleNewItemImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast("error", "Image file must be under 5MB.");
      return;
    }
    try {
      const compressed = await compressImageFile(file, 650, 0.72);
      setNewItemImage(compressed);
    } catch {
      showToast("error", "Could not process selected image.");
    }
  };

  const handleSaveEditedItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    const numericPrice = Number(editPrice);
    if (!editName.trim() || Number.isNaN(numericPrice) || numericPrice < 0) {
      showToast("error", "Please enter a valid item name and price.");
      return;
    }

    setIsSavingMenu(true);
    try {
      const isCustom = menuOverrides.customItems.some((c) => c.id === selectedItem.id);
      const updatedFields: Partial<MenuItem> = {
        name: editName.trim(),
        price: numericPrice,
        category: editCategory || selectedItem.category,
        description: editDescription.trim(),
        badge: editBadge.trim() || undefined,
        pieces: editPieces.trim() || undefined,
        isVeg: editIsVeg,
        isSpicy: editIsSpicy,
        image: editImage.trim() || selectedItem.image,
      };

      const nextState: MenuOverridesState = {
        overrides: { ...menuOverrides.overrides },
        deletedIds: [...menuOverrides.deletedIds],
        customItems: [...menuOverrides.customItems],
        customCategories: [...menuOverrides.customCategories],
      };

      if (isCustom) {
        nextState.customItems = nextState.customItems.map((ci) =>
          ci.id === selectedItem.id ? { ...ci, ...updatedFields, id: ci.id } : ci
        );
        delete nextState.overrides[selectedItem.id];
      } else {
        nextState.overrides[selectedItem.id] = updatedFields;
      }

      await updateMenuOverrides(nextState);
      showToast("success", `Updated "${editName.trim()}" across the live menu.`);
    } catch {
      showToast("error", "Failed to save item changes.");
    } finally {
      setIsSavingMenu(false);
    }
  };

  const handleResetBaseItem = async (id: string) => {
    const base = baseItemById.get(id);
    if (!base) return;
    setIsSavingMenu(true);
    try {
      const nextOverrides = { ...menuOverrides.overrides };
      delete nextOverrides[id];
      await updateMenuOverrides({
        ...menuOverrides,
        overrides: nextOverrides,
      });
      populateEditForm(base);
      showToast("success", `Restored "${base.name}" to default QR menu.`);
    } finally {
      setIsSavingMenu(false);
    }
  };

  const handleDeleteOrHideItem = async (item: MenuItem) => {
    if (!confirm(`Remove "${item.name}" from the live menu?`)) return;
    setIsSavingMenu(true);
    try {
      const isCustom = menuOverrides.customItems.some((c) => c.id === item.id);
      const nextOverrides = { ...menuOverrides.overrides };
      delete nextOverrides[item.id];

      const nextState: MenuOverridesState = {
        overrides: nextOverrides,
        deletedIds: isCustom
          ? menuOverrides.deletedIds
          : Array.from(new Set([...menuOverrides.deletedIds, item.id])),
        customItems: isCustom
          ? menuOverrides.customItems.filter((c) => c.id !== item.id)
          : menuOverrides.customItems,
        customCategories: menuOverrides.customCategories,
      };

      await updateMenuOverrides(nextState);
      setSelectedItemId("");
      showToast("success", `Removed "${item.name}" from the live menu.`);
    } finally {
      setIsSavingMenu(false);
    }
  };

  const handleRestoreDeletedItem = async (item: MenuItem) => {
    setIsSavingMenu(true);
    try {
      await updateMenuOverrides({
        ...menuOverrides,
        deletedIds: menuOverrides.deletedIds.filter((id) => id !== item.id),
      });
      showToast("success", `Restored "${item.name}" to the live menu.`);
    } finally {
      setIsSavingMenu(false);
    }
  };

  const handleAddNewMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(newItemPrice);
    if (!newItemName.trim() || Number.isNaN(numericPrice) || numericPrice < 0) {
      showToast("error", "Please enter a valid item name and price.");
      return;
    }

    let finalCategoryId = targetExistingCat || menuCategories[0]?.id || "";
    const nextCustomCategories: CustomCategoryMeta[] = [...menuOverrides.customCategories];

    if (useNewCategory) {
      const catTitle = newCategoryName.trim();
      if (!catTitle) {
        showToast("error", "Please enter a name for the new menu category.");
        return;
      }
      const existingMatch = menuCategories.find(
        (c) => c.name.toLowerCase() === catTitle.toLowerCase()
      );
      if (existingMatch) {
        finalCategoryId = existingMatch.id;
      } else {
        let candidateSlug = slugifyCategory(catTitle);
        if (menuCategories.some((c) => c.id === candidateSlug)) {
          candidateSlug = `${candidateSlug}-${Date.now().toString().slice(-4)}`;
        }
        finalCategoryId = candidateSlug;
        nextCustomCategories.push({
          id: candidateSlug,
          name: catTitle,
          description: newCategoryDesc.trim(),
        });
      }
    }

    if (!finalCategoryId) {
      showToast("error", "Please select or create a category.");
      return;
    }

    setIsSavingMenu(true);
    try {
      const createdItem: MenuItem = {
        id: `custom-${Date.now()}`,
        name: newItemName.trim(),
        category: finalCategoryId,
        price: numericPrice,
        description: newItemDesc.trim(),
        isVeg: newItemIsVeg,
        isSpicy: newItemIsSpicy,
        image: newItemImage.trim() || "/images/cafe7-general-hero.webp",
        badge: newItemBadge.trim() || undefined,
        pieces: newItemPieces.trim() || undefined,
      };

      await updateMenuOverrides({
        ...menuOverrides,
        customCategories: nextCustomCategories,
        customItems: [...menuOverrides.customItems, createdItem],
      });

      setNewItemName("");
      setNewItemPrice("");
      setNewItemDesc("");
      setNewItemBadge("");
      setNewItemPieces("");
      setNewCategoryName("");
      setNewCategoryDesc("");
      setUseNewCategory(false);
      setTargetExistingCat(finalCategoryId);
      setEditorCatFilter(finalCategoryId);
      showToast("success", `Added "${createdItem.name}" to the live menu!`);
    } catch {
      showToast("error", "Failed to add new menu item.");
    } finally {
      setIsSavingMenu(false);
    }
  };

  // ---------------- Operating Hours Actions ----------------
  const handleSaveHours = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hoursForm.daysLabel.trim() || !hoursForm.regularHours.trim()) {
      showToast("error", "Please enter both operating days and hours.");
      return;
    }
    setIsSavingHours(true);
    try {
      const saved = await updateStoreHours({
        ...hoursForm,
        daysLabel: hoursForm.daysLabel.trim(),
        regularHours: hoursForm.regularHours.trim(),
        weekendDaysLabel: (hoursForm.weekendDaysLabel || "").trim(),
        weekendHours: (hoursForm.weekendHours || "").trim(),
        specialNotice: hoursForm.specialNotice.trim(),
        updatedAt: new Date().toISOString(),
      });
      setHoursForm(saved);
      showToast("success", "Operating hours updated live on Homepage & Footer.");
    } catch {
      showToast("error", "Could not save operating hours.");
    } finally {
      setIsSavingHours(false);
    }
  };

  // ---------------- Offers Actions ----------------
  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast("error", "Image file must be under 5MB.");
      return;
    }

    try {
      const compressed = await compressImageFile(file, 650, 0.65);
      setImagePreview(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImagePreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imagePreview) {
      showToast("error", "Please enter an offer title and select a poster image.");
      return;
    }

    setIsUploading(true);
    try {
      const newOffer: Offer = {
        id: `offer-${Date.now()}`,
        title: title.trim(),
        description:
          description.trim() || "Visit Café 7 to enjoy this limited-time promotional delight!",
        image: imagePreview,
        badge: badge.trim() || "Special",
        validTill: validTill.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      const updated = await saveOfferToServer(newOffer);
      setOffers(updated);
      onOffersChange?.(updated);

      setTitle("");
      setDescription("");
      setBadge("Special Offer");
      setValidTill("");
      setImagePreview("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      showToast("success", "Promotional offer is now LIVE across Café 7!");
      setActiveTab("manage");
    } catch {
      showToast("error", "Failed to save offer.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteOffer = async (id: string, offerTitle: string) => {
    if (confirm(`Delete "${offerTitle}"? This cannot be undone.`)) {
      const updated = await deleteOfferFromServer(id);
      setOffers(updated);
      onOffersChange?.(updated);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 14 }}
          className="relative w-full max-w-3xl bg-[#F7F1E2] border-2 border-[#C9A24B] rounded-[2rem] shadow-2xl overflow-hidden text-[#111111] flex flex-col max-h-[92vh]"
        >
          {/* Gold & Black Badge Header */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-[#111111] border-b-2 border-[#C9A24B] shrink-0">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-[#1C1810] border border-[#C9A24B] flex items-center justify-center text-[#F4D27B] shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#F4D27B] tracking-tight">
                  Café 7 Admin Console
                </h2>
                <p className="text-[11px] font-medium text-[#E6DFCE]">
                  {isAuthenticated
                    ? "Edit menu items, add categories, set hours & manage offers"
                    : "Authorized Café 7 Management Access"}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {isAuthenticated && (
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 rounded-full border border-[#C9A24B]/30 text-[#E6DFCE] hover:text-[#F4D27B] hover:border-[#C9A24B] transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 rounded-full border border-[#C9A24B]/30 text-[#E6DFCE] hover:text-[#F4D27B] hover:border-[#C9A24B] transition-colors"
                aria-label="Close Admin Panel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Toast Banner */}
          {toastMsg && (
            <div
              className={`px-5 py-2.5 text-xs font-bold flex items-center justify-between border-b ${
                toastMsg.type === "success"
                  ? "bg-emerald-950 text-emerald-200 border-emerald-700"
                  : "bg-red-950 text-red-200 border-red-700"
              }`}
            >
              <span className="flex items-center gap-2">
                {toastMsg.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                {toastMsg.text}
              </span>
              <button onClick={() => setToastMsg(null)} className="opacity-70 hover:opacity-100">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Body Content */}
          <div className="p-5 sm:p-6 overflow-y-auto flex-1">
            {!isAuthenticated ? (
              /* ---------------- LOGIN SCREEN ---------------- */
              <form onSubmit={handleLogin} className="space-y-4 max-w-sm mx-auto py-4">
                <div className="text-center mb-6">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#111111] border-2 border-[#C9A24B] flex items-center justify-center mb-3 text-[#F4D27B] shadow-md">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#111111]">Staff Sign In</h3>
                  <p className="text-xs text-[#5B4F3B] mt-1">
                    Enter your Café 7 staff credentials to edit the menu & hours.
                  </p>
                </div>

                {authError && (
                  <div className="flex items-center space-x-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5B4F3B] mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="Enter username"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#C9A24B]/50 focus:outline-none focus:border-[#111111] text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5B4F3B] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Enter admin password"
                      className="w-full px-4 py-2.5 pr-10 rounded-xl bg-white border border-[#C9A24B]/50 focus:outline-none focus:border-[#111111] text-sm font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B4F3B] hover:text-[#111111]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B] font-bold text-sm hover:bg-[#1E1910] active:scale-[0.98] transition-all shadow-md mt-2"
                >
                  Unlock Admin Console
                </button>
              </form>
            ) : (
              /* ---------------- ADMIN DASHBOARD ---------------- */
              <div className="space-y-5">
                {/* 4 Top Navigation Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#EFE6CF] p-1.5 rounded-2xl border border-[#C9A24B]/40">
                  <button
                    type="button"
                    onClick={() => setActiveTab("menu")}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "menu"
                        ? "bg-[#111111] text-[#F4D27B] border border-[#C9A24B] shadow-sm"
                        : "text-[#4D422E] hover:text-[#111111]"
                    }`}
                  >
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                    <span>Menu Editor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("hours")}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "hours"
                        ? "bg-[#111111] text-[#F4D27B] border border-[#C9A24B] shadow-sm"
                        : "text-[#4D422E] hover:text-[#111111]"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Hours</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("upload")}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "upload"
                        ? "bg-[#111111] text-[#F4D27B] border border-[#C9A24B] shadow-sm"
                        : "text-[#4D422E] hover:text-[#111111]"
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Offer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("manage")}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      activeTab === "manage"
                        ? "bg-[#111111] text-[#F4D27B] border border-[#C9A24B] shadow-sm"
                        : "text-[#4D422E] hover:text-[#111111]"
                    }`}
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Offers ({offers.length})</span>
                  </button>
                </div>

                {/* ============== TAB 1: MENU EDITOR ============== */}
                {activeTab === "menu" && (
                  <div className="space-y-4">
                    {/* Sub-mode Toggle */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2.5 rounded-2xl border border-[#C9A24B]/40">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setMenuSubMode("edit")}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                            menuSubMode === "edit"
                              ? "bg-[#111111] text-[#F4D27B] border border-[#C9A24B]"
                              : "bg-[#F7F1E2] text-[#4D422E] hover:text-[#111111]"
                          }`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Select &amp; Modify Item ({allActiveItems.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setMenuSubMode("add")}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                            menuSubMode === "add"
                              ? "bg-[#111111] text-[#F4D27B] border border-[#C9A24B]"
                              : "bg-[#F7F1E2] text-[#4D422E] hover:text-[#111111]"
                          }`}
                        >
                          <FolderPlus className="w-3.5 h-3.5" />
                          <span>Add New Item / Menu</span>
                        </button>
                      </div>
                      <span className="text-[11px] font-semibold text-[#6E5C3E] px-2">
                        {menuCategories.length} categories live
                      </span>
                    </div>

                    {menuSubMode === "edit" ? (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        {/* Left column: Filter + Select Individual Item */}
                        <div className="md:col-span-5 bg-white rounded-2xl border border-[#C9A24B]/45 p-3.5 flex flex-col gap-2.5 max-h-[430px]">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#7A5915] mb-1">
                              Category Filter
                            </label>
                            <select
                              value={editorCatFilter}
                              onChange={(e) => setEditorCatFilter(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs font-semibold focus:outline-none focus:border-[#111111]"
                            >
                              <option value="all">
                                All Categories ({allActiveItems.length} items)
                              </option>
                              {menuCategories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                  {cat.name} ({cat.items.length})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="relative">
                            <Search className="w-3.5 h-3.5 text-[#7A5915] absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={editorSearch}
                              onChange={(e) => setEditorSearch(e.target.value)}
                              placeholder="Search item to edit..."
                              className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs focus:outline-none focus:border-[#111111]"
                            />
                          </div>

                          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                            {filteredItems.length === 0 ? (
                              <p className="text-xs text-[#6E5C3E] text-center py-8">
                                No matching items found.
                              </p>
                            ) : (
                              filteredItems.map((item) => {
                                const isSelected = item.id === selectedItemId;
                                const isModified = Boolean(menuOverrides.overrides[item.id]);
                                const isCustom = menuOverrides.customItems.some(
                                  (c) => c.id === item.id
                                );
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => populateEditForm(item)}
                                    className={`w-full text-left p-2 rounded-xl border transition-all flex items-center gap-2.5 ${
                                      isSelected
                                        ? "bg-[#111111] text-[#F4D27B] border-[#C9A24B] shadow-sm"
                                        : "bg-[#FBF7EE] text-[#111111] border-[#C9A24B]/25 hover:border-[#C9A24B]"
                                    }`}
                                  >
                                    <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-white border border-[#C9A24B]/30 shrink-0">
                                      <Image
                                        src={item.image || "/images/cafe7-general-hero.webp"}
                                        alt={item.name}
                                        fill
                                        unoptimized={item.image?.startsWith("data:")}
                                        className="object-cover"
                                      />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5">
                                        <p className="text-xs font-bold truncate">{item.name}</p>
                                        {(isModified || isCustom) && (
                                          <span
                                            className={`text-[9px] px-1.5 py-0.5 rounded font-bold shrink-0 ${
                                              isSelected
                                                ? "bg-[#C9A24B] text-[#111111]"
                                                : "bg-[#EFE2C0] text-[#7A5915]"
                                            }`}
                                          >
                                            {isCustom ? "NEW" : "EDITED"}
                                          </span>
                                        )}
                                      </div>
                                      <p
                                        className={`text-[11px] truncate ${
                                          isSelected ? "text-[#E6DFCE]" : "text-[#6E5C3E]"
                                        }`}
                                      >
                                        ₹{item.price} · {item._categoryName}
                                      </p>
                                    </div>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        </div>

                        {/* Right column: Modify Selected Item Form */}
                        <div className="md:col-span-7 bg-white rounded-2xl border border-[#C9A24B]/45 p-4">
                          {selectedItem ? (
                            <form onSubmit={handleSaveEditedItem} className="space-y-3">
                              <div className="flex items-center justify-between border-b border-[#C9A24B]/25 pb-2.5">
                                <div>
                                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#9A6B14]">
                                    Modifying Item
                                  </span>
                                  <h4 className="font-serif text-base font-bold text-[#111111]">
                                    {selectedItem.name}
                                  </h4>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {Boolean(menuOverrides.overrides[selectedItem.id]) &&
                                    baseItemById.has(selectedItem.id) && (
                                      <button
                                        type="button"
                                        onClick={() => handleResetBaseItem(selectedItem.id)}
                                        className="px-2.5 py-1.5 rounded-lg border border-[#C9A24B]/50 text-[11px] font-bold text-[#7A5915] hover:bg-[#FBF7EE] flex items-center gap-1"
                                        title="Reset to default QR menu values"
                                      >
                                        <RotateCcw className="w-3 h-3" />
                                        <span>Reset</span>
                                      </button>
                                    )}
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteOrHideItem(selectedItem)}
                                    className="px-2.5 py-1.5 rounded-lg border border-red-200 text-[11px] font-bold text-red-600 hover:bg-red-50 flex items-center gap-1"
                                    title="Remove item from live menu"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    <span>Remove</span>
                                  </button>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                <div className="sm:col-span-2">
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                                    Item Name *
                                  </label>
                                  <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    required
                                    className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs font-semibold focus:outline-none focus:border-[#111111]"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                                    Price (₹) *
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={editPrice}
                                    onChange={(e) => setEditPrice(e.target.value)}
                                    required
                                    className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs font-bold focus:outline-none focus:border-[#111111]"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div>
                                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                                    Category
                                  </label>
                                  <select
                                    value={editCategory}
                                    onChange={(e) => setEditCategory(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs font-semibold focus:outline-none focus:border-[#111111]"
                                  >
                                    {menuCategories.map((cat) => (
                                      <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                                      Badge (Optional)
                                    </label>
                                    <input
                                      type="text"
                                      value={editBadge}
                                      onChange={(e) => setEditBadge(e.target.value)}
                                      placeholder="e.g. Signature"
                                      className="w-full px-2.5 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs focus:outline-none focus:border-[#111111]"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                                      Portion/Pieces
                                    </label>
                                    <input
                                      type="text"
                                      value={editPieces}
                                      onChange={(e) => setEditPieces(e.target.value)}
                                      placeholder="e.g. 5 pcs"
                                      className="w-full px-2.5 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs focus:outline-none focus:border-[#111111]"
                                    />
                                  </div>
                                </div>
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                                  Description
                                </label>
                                <textarea
                                  rows={2}
                                  value={editDescription}
                                  onChange={(e) => setEditDescription(e.target.value)}
                                  className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs focus:outline-none focus:border-[#111111] resize-none"
                                />
                              </div>

                              <div className="flex flex-wrap items-center gap-4 pt-0.5">
                                <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={editIsVeg}
                                    onChange={(e) => setEditIsVeg(e.target.checked)}
                                    className="rounded border-[#C9A24B] text-[#111111]"
                                  />
                                  <span className="text-emerald-700">Vegetarian (Green Dot)</span>
                                </label>
                                <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={editIsSpicy}
                                    onChange={(e) => setEditIsSpicy(e.target.checked)}
                                    className="rounded border-[#C9A24B] text-[#111111]"
                                  />
                                  <span className="text-amber-700">Spicy Item</span>
                                </label>
                              </div>

                              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/35">
                                <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-white border border-[#C9A24B]/40 shrink-0">
                                  <Image
                                    src={editImage || "/images/cafe7-general-hero.webp"}
                                    alt={editName || "Preview"}
                                    fill
                                    unoptimized={editImage.startsWith("data:")}
                                    className="object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0 space-y-1.5">
                                  <input
                                    type="text"
                                    value={editImage}
                                    onChange={(e) => setEditImage(e.target.value)}
                                    placeholder="/images/items/..."
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#C9A24B]/40 text-[11px] focus:outline-none"
                                  />
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => editImageInputRef.current?.click()}
                                      className="px-2.5 py-1 rounded-lg bg-[#111111] text-[#F4D27B] text-[11px] font-bold hover:bg-[#231D13] inline-flex items-center gap-1"
                                    >
                                      <Upload className="w-3 h-3" />
                                      <span>Upload Photo</span>
                                    </button>
                                    <span className="text-[10px] text-[#6E5C3E]">
                                      Auto-compressed WebP/JPEG
                                    </span>
                                  </div>
                                  <input
                                    ref={editImageInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleEditImageFile}
                                    className="hidden"
                                  />
                                </div>
                              </div>

                              <button
                                type="submit"
                                disabled={isSavingMenu}
                                className="w-full py-2.5 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B] font-bold text-xs hover:bg-[#1D1810] transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>
                                  {isSavingMenu ? "Saving Changes..." : "Save Item Changes"}
                                </span>
                              </button>
                            </form>
                          ) : (
                            <div className="text-center py-14 text-xs text-[#6E5C3E]">
                              Select any item from the left list to edit its name, price, photo or
                              details.
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      /* ============== ADD NEW ITEM / NEW MENU CATEGORY ============== */
                      <form
                        onSubmit={handleAddNewMenuItem}
                        className="bg-white rounded-2xl border border-[#C9A24B]/45 p-4 sm:p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A24B]/25 pb-3">
                          <div>
                            <h4 className="font-serif text-base font-bold text-[#111111]">
                              Add New Menu Item or Create New Menu Section
                            </h4>
                            <p className="text-[11px] text-[#6E5C3E]">
                              Publish new dishes immediately to the digital QR menu.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setUseNewCategory((v) => !v)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center gap-1.5 ${
                              useNewCategory
                                ? "bg-[#111111] text-[#F4D27B] border-[#C9A24B]"
                                : "bg-[#FBF7EE] text-[#7A5915] border-[#C9A24B]/50 hover:border-[#111111]"
                            }`}
                          >
                            <FolderPlus className="w-3.5 h-3.5" />
                            <span>
                              {useNewCategory ? "Using New Menu Category" : "+ Create New Category"}
                            </span>
                          </button>
                        </div>

                        {useNewCategory ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/40">
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#9A6B14] mb-1">
                                New Category / Menu Name *
                              </label>
                              <input
                                type="text"
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                placeholder="e.g. Signature Pasta or Waffle Bar"
                                required={useNewCategory}
                                className="w-full px-3 py-2 rounded-xl bg-white border border-[#C9A24B]/45 text-xs font-semibold focus:outline-none focus:border-[#111111]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                                Category Subtitle (Optional)
                              </label>
                              <input
                                type="text"
                                value={newCategoryDesc}
                                onChange={(e) => setNewCategoryDesc(e.target.value)}
                                placeholder="Freshly baked Belgian waffles"
                                className="w-full px-3 py-2 rounded-xl bg-white border border-[#C9A24B]/45 text-xs focus:outline-none focus:border-[#111111]"
                              />
                            </div>
                          </div>
                        ) : (
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                              Target Menu Category *
                            </label>
                            <select
                              value={targetExistingCat}
                              onChange={(e) => setTargetExistingCat(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs font-semibold focus:outline-none focus:border-[#111111]"
                            >
                              {menuCategories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                  {cat.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                              New Item Name *
                            </label>
                            <input
                              type="text"
                              value={newItemName}
                              onChange={(e) => setNewItemName(e.target.value)}
                              required
                              placeholder="e.g. Belgian Choco Waffle"
                              className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs font-semibold focus:outline-none focus:border-[#111111]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                              Price (₹) *
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={newItemPrice}
                              onChange={(e) => setNewItemPrice(e.target.value)}
                              required
                              placeholder="179"
                              className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs font-bold focus:outline-none focus:border-[#111111]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                              Badge Label (Optional)
                            </label>
                            <input
                              type="text"
                              value={newItemBadge}
                              onChange={(e) => setNewItemBadge(e.target.value)}
                              placeholder="e.g. Chef's New"
                              className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs focus:outline-none focus:border-[#111111]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                              Portion / Pieces (Optional)
                            </label>
                            <input
                              type="text"
                              value={newItemPieces}
                              onChange={(e) => setNewItemPieces(e.target.value)}
                              placeholder="e.g. 2 pcs"
                              className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs focus:outline-none focus:border-[#111111]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                            Description
                          </label>
                          <textarea
                            rows={2}
                            value={newItemDesc}
                            onChange={(e) => setNewItemDesc(e.target.value)}
                            placeholder="Crisp golden waffle drizzled with warm dark chocolate..."
                            className="w-full px-3 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-xs focus:outline-none focus:border-[#111111] resize-none"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newItemIsVeg}
                              onChange={(e) => setNewItemIsVeg(e.target.checked)}
                              className="rounded border-[#C9A24B]"
                            />
                            <span className="text-emerald-700">Vegetarian</span>
                          </label>
                          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newItemIsSpicy}
                              onChange={(e) => setNewItemIsSpicy(e.target.checked)}
                              className="rounded border-[#C9A24B]"
                            />
                            <span className="text-amber-700">Spicy Item</span>
                          </label>
                        </div>

                        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/35">
                          <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-white border border-[#C9A24B]/40 shrink-0">
                            <Image
                              src={newItemImage || "/images/cafe7-general-hero.webp"}
                              alt="New item preview"
                              fill
                              unoptimized={newItemImage.startsWith("data:")}
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 space-y-1.5">
                            <input
                              type="text"
                              value={newItemImage}
                              onChange={(e) => setNewItemImage(e.target.value)}
                              placeholder="/images/items/..."
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#C9A24B]/40 text-[11px] focus:outline-none"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => newItemImageInputRef.current?.click()}
                                className="px-3 py-1 rounded-lg bg-[#111111] text-[#F4D27B] text-[11px] font-bold hover:bg-[#231D13] inline-flex items-center gap-1"
                              >
                                <Upload className="w-3 h-3" />
                                <span>Upload Item Photo</span>
                              </button>
                            </div>
                            <input
                              ref={newItemImageInputRef}
                              type="file"
                              accept="image/*"
                              onChange={handleNewItemImageFile}
                              className="hidden"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isSavingMenu}
                          className="w-full py-3 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B] font-bold text-sm hover:bg-[#1D1810] transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                        >
                          <Plus className="w-4 h-4" />
                          <span>
                            {isSavingMenu ? "Publishing..." : "Publish New Item to Live Menu"}
                          </span>
                        </button>
                      </form>
                    )}

                    {/* Hidden Default Items Recovery Strip */}
                    {deletedBaseItems.length > 0 && (
                      <div className="bg-white rounded-2xl border border-[#C9A24B]/45 p-3.5">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A5915] mb-2">
                          Hidden Default Menu Items ({deletedBaseItems.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {deletedBaseItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleRestoreDeletedItem(item)}
                              className="px-2.5 py-1 rounded-full bg-[#FBF7EE] border border-[#C9A24B]/50 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-[#F4D27B] transition-colors inline-flex items-center gap-1.5"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Restore {item.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ============== TAB 2: OPERATING HOURS ============== */}
                {activeTab === "hours" && (
                  <form
                    onSubmit={handleSaveHours}
                    className="bg-white rounded-2xl border border-[#C9A24B]/45 p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A24B]/25 pb-3">
                      <div>
                        <h4 className="font-serif text-base font-bold text-[#111111]">
                          Operating Hours &amp; Occasion Schedule
                        </h4>
                        <p className="text-[11px] text-[#6E5C3E]">
                          Extend hours for special occasions, set early closing, or close for a day.
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border ${
                          hoursForm.statusMode === "closed"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : hoursForm.statusMode === "extended"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : hoursForm.statusMode === "early-close"
                                ? "bg-amber-50 text-amber-800 border-amber-300"
                                : "bg-[#FBF7EE] text-[#9A6B14] border-[#C9A24B]/50"
                        }`}
                      >
                        {STATUS_MODE_OPTIONS.find((s) => s.value === hoursForm.statusMode)?.label}
                      </span>
                    </div>

                    {/* Quick 1-click Presets */}
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A5915] mb-2">
                        Quick Schedule Presets
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {HOURS_PRESETS.map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              setHoursForm((prev) => ({
                                ...prev,
                                daysLabel: preset.daysLabel,
                                regularHours: preset.regularHours,
                                weekendDaysLabel: preset.weekendDaysLabel,
                                weekendHours: preset.weekendHours,
                                statusMode: preset.statusMode,
                                specialNotice: preset.specialNotice,
                              }))
                            }
                            className="px-3 py-1.5 rounded-full bg-[#FBF7EE] border border-[#C9A24B]/50 text-xs font-bold text-[#111111] hover:bg-[#111111] hover:text-[#F4D27B] transition-all inline-flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3 text-[#C9A24B]" />
                            <span>{preset.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                          Late Weekend Days Label
                        </label>
                        <input
                          type="text"
                          value={hoursForm.weekendDaysLabel}
                          onChange={(e) =>
                            setHoursForm((prev) => ({
                              ...prev,
                              weekendDaysLabel: e.target.value,
                            }))
                          }
                          placeholder="Thu, Fri & Sat"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-sm font-semibold focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                          Late Weekend Hours
                        </label>
                        <input
                          type="text"
                          value={hoursForm.weekendHours}
                          onChange={(e) =>
                            setHoursForm((prev) => ({
                              ...prev,
                              weekendHours: e.target.value,
                            }))
                          }
                          placeholder="10:00 AM – 12:00 AM (Midnight)"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-sm font-semibold focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                          Weekday / Sun–Wed Days Label *
                        </label>
                        <input
                          type="text"
                          value={hoursForm.daysLabel}
                          onChange={(e) =>
                            setHoursForm((prev) => ({ ...prev, daysLabel: e.target.value }))
                          }
                          required
                          placeholder="Sun – Wed"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-sm font-semibold focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                          Sun–Wed Open – Close Time *
                        </label>
                        <input
                          type="text"
                          value={hoursForm.regularHours}
                          onChange={(e) =>
                            setHoursForm((prev) => ({ ...prev, regularHours: e.target.value }))
                          }
                          required
                          placeholder="10:00 AM – 10:00 PM"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-sm font-semibold focus:outline-none focus:border-[#111111]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1.5">
                        Schedule Status Mode
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {STATUS_MODE_OPTIONS.map((opt) => {
                          const active = hoursForm.statusMode === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                setHoursForm((prev) => ({ ...prev, statusMode: opt.value }))
                              }
                              className={`p-2.5 rounded-xl border text-left transition-all ${
                                active
                                  ? "bg-[#111111] text-[#F4D27B] border-[#C9A24B] shadow-sm"
                                  : "bg-[#FBF7EE] text-[#111111] border-[#C9A24B]/35 hover:border-[#C9A24B]"
                              }`}
                            >
                              <div className="text-xs font-bold">{opt.label}</div>
                              <div
                                className={`text-[10px] mt-0.5 ${
                                  active ? "text-[#E6DFCE]" : "text-[#6E5C3E]"
                                }`}
                              >
                                {opt.helper}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                        Special Occasion / Early Close Notice (Optional)
                      </label>
                      <input
                        type="text"
                        value={hoursForm.specialNotice}
                        onChange={(e) =>
                          setHoursForm((prev) => ({ ...prev, specialNotice: e.target.value }))
                        }
                        placeholder="e.g. Open till Midnight for Weekend Special!"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 text-sm focus:outline-none focus:border-[#111111]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSavingHours}
                      className="w-full py-3 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B] font-bold text-sm hover:bg-[#1D1810] transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {isSavingHours ? "Saving Hours..." : "Save Operating Hours Live"}
                      </span>
                    </button>
                  </form>
                )}

                {/* ============== TAB 3: UPLOAD OFFER ============== */}
                {activeTab === "upload" && (
                  <form
                    onSubmit={handleUploadOffer}
                    className="bg-white rounded-2xl border border-[#C9A24B]/45 p-4 sm:p-5 space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5B4F3B] mb-1.5">
                        Offer Poster / Photo *
                      </label>
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className={`relative border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all min-h-[160px] ${
                          imagePreview
                            ? "border-[#C9A24B] bg-[#FBF7EE]"
                            : "border-[#C9A24B]/50 hover:border-[#111111] bg-[#FBF7EE]"
                        }`}
                      >
                        {imagePreview ? (
                          <div className="relative w-full h-40 rounded-xl overflow-hidden shadow-inner">
                            <Image
                              src={imagePreview}
                              alt="Offer Preview"
                              fill
                              unoptimized
                              className="object-contain bg-black/5"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                              <span className="text-white text-xs font-bold px-3 py-1.5 bg-black/70 rounded-full flex items-center space-x-1">
                                <Upload className="w-3.5 h-3.5" />
                                <span>Change Image</span>
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center space-y-2 py-2">
                            <div className="w-12 h-12 mx-auto rounded-full bg-[#111111] border border-[#C9A24B] flex items-center justify-center text-[#F4D27B]">
                              <ImageIcon className="w-6 h-6" />
                            </div>
                            <p className="text-sm font-bold text-[#111111]">
                              Click to browse offer image
                            </p>
                            <p className="text-[11px] text-[#6E5C3E]">
                              Supports JPG, PNG, WebP (Max 5MB, auto-compressed)
                            </p>
                          </div>
                        )}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleImageSelect}
                          className="hidden"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                          Offer Title *
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          required
                          placeholder="e.g. Weekend Mega Deal"
                          className="w-full px-3.5 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 focus:outline-none focus:border-[#111111] text-sm font-semibold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                          Badge Tag
                        </label>
                        <input
                          type="text"
                          value={badge}
                          onChange={(e) => setBadge(e.target.value)}
                          placeholder="e.g. 20% OFF"
                          className="w-full px-3.5 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 focus:outline-none focus:border-[#111111] text-sm font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                        Offer Details
                      </label>
                      <textarea
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe terms, items covered, or timings..."
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 focus:outline-none focus:border-[#111111] text-sm resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5B4F3B] mb-1">
                        Validity (Optional)
                      </label>
                      <input
                        type="text"
                        value={validTill}
                        onChange={(e) => setValidTill(e.target.value)}
                        placeholder="e.g. Valid every Friday to Sunday"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FBF7EE] border border-[#C9A24B]/45 focus:outline-none focus:border-[#111111] text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isUploading || !imagePreview || !title.trim()}
                      className="w-full py-3 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B] font-bold text-sm hover:bg-[#1D1810] disabled:opacity-50 transition-all shadow-md flex items-center justify-center space-x-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>
                        {isUploading ? "Publishing Offer..." : "Publish Promotional Offer"}
                      </span>
                    </button>
                  </form>
                )}

                {/* ============== TAB 4: MANAGE OFFERS ============== */}
                {activeTab === "manage" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                      <span className="text-xs font-bold text-[#5B4F3B]">
                        Total Active Offers: {offers.length}
                      </span>
                      <div className="flex items-center space-x-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await refreshOffers();
                            onOffersChange?.();
                          }}
                          className="text-xs font-bold text-[#7A5915] hover:underline px-2 py-1"
                        >
                          Refresh
                        </button>
                        {offers.length > 0 && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (
                                confirm(
                                  "Clear ALL active offers? This deletes all promotional banners."
                                )
                              ) {
                                const empty = await deleteAllOffersFromServer();
                                setOffers(empty);
                                onOffersChange?.(empty);
                              }
                            }}
                            className="text-xs font-bold text-red-600 hover:bg-red-50 px-2.5 py-1 rounded-lg border border-red-200 transition-colors"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                    </div>

                    {offers.length === 0 ? (
                      <div className="text-center py-12 bg-white rounded-2xl border border-[#C9A24B]/40">
                        <p className="text-sm font-medium text-[#5B4F3B]">
                          No promotional offers live right now.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveTab("upload")}
                          className="mt-3 text-xs font-bold text-[#9A6B14] hover:underline"
                        >
                          + Create Your First Offer
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                        {offers.map((offer) => (
                          <div
                            key={offer.id}
                            className="flex items-start space-x-4 p-3 rounded-2xl bg-white border border-[#C9A24B]/40 shadow-sm hover:border-[#C9A24B] transition-all"
                          >
                            <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#FBF7EE] border border-[#C9A24B]/30">
                              <Image
                                src={offer.image}
                                alt={offer.title}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2">
                                {offer.badge && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#111111] text-[#F4D27B] border border-[#C9A24B]/60">
                                    {offer.badge}
                                  </span>
                                )}
                                {offer.validTill && (
                                  <span className="text-[10px] font-medium text-[#6E5C3E] truncate">
                                    • {offer.validTill}
                                  </span>
                                )}
                              </div>
                              <h4 className="font-serif text-sm font-bold text-[#111111] truncate mt-1">
                                {offer.title}
                              </h4>
                              <p className="text-xs text-[#5B4F3B] line-clamp-2 mt-0.5 leading-relaxed">
                                {offer.description}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteOffer(offer.id, offer.title)}
                              className="p-2 text-[#6E5C3E] hover:text-red-600 hover:bg-red-50 rounded-full transition-colors shrink-0"
                              title="Delete Offer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
