"use client";

import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useEffect,
  useCallback,
} from "react";
import { MENU_CATEGORIES, MenuCategory, MenuItem } from "@/data/menu";
import {
  Offer,
  getStoredOffers,
  fetchOffersFromServer,
  STORAGE_KEY_AUTH,
} from "@/data/offers";
import {
  StoreHoursSettings,
  DEFAULT_STORE_HOURS,
  getStoredSettings,
  fetchSettingsFromServer,
  saveSettingsToServer,
} from "@/data/settings";
import {
  MenuOverridesState,
  EMPTY_MENU_OVERRIDES,
  mergeMenuCategories,
  getStoredMenuOverrides,
  fetchMenuOverridesFromServer,
  saveMenuOverridesToServer,
} from "@/data/menu-overrides";

export interface CartItem {
  cartKey: string;
  item: MenuItem;
  unitPrice: number;
  displayName: string;
  quantity: number;
}

interface CartContextValue {
  cart: CartItem[];
  cartTotal: number;
  cartItemCount: number;
  addToCart: (item: MenuItem, extraCost?: number, labelSuffix?: string) => void;
  updateCartQuantity: (cartKey: string, delta: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isMenuCardOpen: boolean;
  setIsMenuCardOpen: (open: boolean) => void;
  isAdminOpen: boolean;
  setIsAdminOpen: (open: boolean) => void;
  isPickerOpen: boolean;
  setIsPickerOpen: (open: boolean) => void;
  toastMessage: string | null;
  triggerToast: (msg: string) => void;
  offers: Offer[];
  setOffers: React.Dispatch<React.SetStateAction<Offer[]>>;
  refreshOffers: () => Promise<void>;
  isAdminLoggedIn: boolean;
  storeHours: StoreHoursSettings;
  updateStoreHours: (next: StoreHoursSettings) => Promise<StoreHoursSettings>;
  refreshSettings: () => Promise<void>;
  menuCategories: MenuCategory[];
  menuOverrides: MenuOverridesState;
  updateMenuOverrides: (next: MenuOverridesState) => Promise<MenuOverridesState>;
  refreshMenu: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = "cafe7_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuCardOpen, setIsMenuCardOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [offers, setOffers] = useState<Offer[]>([]);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [storeHours, setStoreHours] = useState<StoreHoursSettings>(DEFAULT_STORE_HOURS);
  const [menuOverrides, setMenuOverrides] = useState<MenuOverridesState>(EMPTY_MENU_OVERRIDES);

  // Hydrate cart from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore storage parse error
    } finally {
      setIsCartLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isCartLoaded) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota error
    }
  }, [cart, isCartLoaded]);

  const refreshOffers = useCallback(async () => {
    if (typeof window !== "undefined") {
      setIsAdminLoggedIn(localStorage.getItem(STORAGE_KEY_AUTH) === "true");
    }
    const loaded = await fetchOffersFromServer();
    setOffers(loaded);
  }, []);

  const refreshSettings = useCallback(async () => {
    const loaded = await fetchSettingsFromServer();
    setStoreHours(loaded);
  }, []);

  const updateStoreHours = useCallback(async (next: StoreHoursSettings) => {
    const saved = await saveSettingsToServer(next);
    setStoreHours(saved);
    return saved;
  }, []);

  const refreshMenu = useCallback(async () => {
    const loaded = await fetchMenuOverridesFromServer();
    setMenuOverrides(loaded);
  }, []);

  const updateMenuOverrides = useCallback(async (next: MenuOverridesState) => {
    const saved = await saveMenuOverridesToServer(next);
    setMenuOverrides(saved);
    return saved;
  }, []);

  useEffect(() => {
    const cached = getStoredOffers();
    if (cached.length > 0) {
      setOffers(cached);
    }
    setStoreHours(getStoredSettings());
    setMenuOverrides(getStoredMenuOverrides());
    if (typeof window !== "undefined") {
      setIsAdminLoggedIn(localStorage.getItem(STORAGE_KEY_AUTH) === "true");
    }
    refreshOffers();
    refreshSettings();
    refreshMenu();

    const handleUpdate = () => {
      if (typeof window !== "undefined") {
        setIsAdminLoggedIn(localStorage.getItem(STORAGE_KEY_AUTH) === "true");
        setOffers(getStoredOffers());
        setStoreHours(getStoredSettings());
        setMenuOverrides(getStoredMenuOverrides());
      }
    };

    window.addEventListener("cafe7_offers_updated", handleUpdate);
    window.addEventListener("cafe7_settings_updated", handleUpdate);
    window.addEventListener("cafe7_menu_updated", handleUpdate);
    window.addEventListener("cafe7_auth_changed", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("cafe7_offers_updated", handleUpdate);
      window.removeEventListener("cafe7_settings_updated", handleUpdate);
      window.removeEventListener("cafe7_menu_updated", handleUpdate);
      window.removeEventListener("cafe7_auth_changed", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [refreshOffers, refreshSettings, refreshMenu]);

  const menuCategories = useMemo(
    () => mergeMenuCategories(MENU_CATEGORIES, menuOverrides),
    [menuOverrides]
  );

  const triggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, extraCost = 0, labelSuffix = "") => {
      const unitPrice = item.price + extraCost;
      const displayName = `${item.name}${labelSuffix}`;
      const cartKey = `${item.id}::${displayName}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.cartKey === cartKey);
        if (existing) {
          return prev.map((i) =>
            i.cartKey === cartKey ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [...prev, { cartKey, item, unitPrice, displayName, quantity: 1 }];
      });
      triggerToast(`Added ${displayName} to order`);
    },
    [triggerToast]
  );

  const updateCartQuantity = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.cartKey === cartKey ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartTotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cart]
  );

  const cartItemCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartTotal,
        cartItemCount,
        addToCart,
        updateCartQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        isMenuCardOpen,
        setIsMenuCardOpen,
        isAdminOpen,
        setIsAdminOpen,
        isPickerOpen,
        setIsPickerOpen,
        toastMessage,
        triggerToast,
        offers,
        setOffers,
        refreshOffers,
        isAdminLoggedIn,
        storeHours,
        updateStoreHours,
        refreshSettings,
        menuCategories,
        menuOverrides,
        updateMenuOverrides,
        refreshMenu,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return ctx;
}
