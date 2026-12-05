import { MenuCategory, MenuItem } from "./menu";

export interface CustomCategoryMeta {
  id: string;
  name: string;
  description?: string;
}

export interface MenuOverridesState {
  overrides: Record<string, Partial<MenuItem>>;
  deletedIds: string[];
  customItems: MenuItem[];
  customCategories: CustomCategoryMeta[];
}

export const EMPTY_MENU_OVERRIDES: MenuOverridesState = {
  overrides: {},
  deletedIds: [],
  customItems: [],
  customCategories: [],
};

const STORAGE_KEY_MENU_OVERRIDES = "cafe7_menu_overrides_v1";

export function mergeMenuCategories(
  baseCategories: MenuCategory[],
  state: MenuOverridesState
): MenuCategory[] {
  const deletedSet = new Set(state.deletedIds || []);
  const overrides = state.overrides || {};
  const customCategories = state.customCategories || [];
  const customItems = state.customItems || [];

  // Map categories starting with baseCategories + customCategories
  const catMap = new Map<string, MenuCategory>();

  for (const cat of baseCategories) {
    catMap.set(cat.id, {
      ...cat,
      items: [],
    });
  }

  for (const cCat of customCategories) {
    if (!catMap.has(cCat.id)) {
      catMap.set(cCat.id, {
        id: cCat.id,
        name: cCat.name,
        description: cCat.description || "",
        items: [],
      });
    }
  }

  // Place base items (applying overrides and skipping deleted, allowing category reassignment!)
  for (const cat of baseCategories) {
    for (const item of cat.items) {
      if (deletedSet.has(item.id)) continue;
      const patch = overrides[item.id];
      const merged: MenuItem = patch ? { ...item, ...patch, id: item.id } : item;
      const targetCatId = merged.category || cat.id;
      const bucket = catMap.get(targetCatId) || catMap.get(cat.id);
      if (bucket) {
        bucket.items.push(merged);
      }
    }
  }

  // Place custom items
  for (const cItem of customItems) {
    if (deletedSet.has(cItem.id)) continue;
    const patch = overrides[cItem.id];
    const merged: MenuItem = patch ? { ...cItem, ...patch, id: cItem.id } : cItem;
    const bucket = catMap.get(merged.category);
    if (bucket) {
      bucket.items.push(merged);
    }
  }

  return Array.from(catMap.values()).filter((c) => c.items.length > 0 || customCategories.some((cc) => cc.id === c.id));
}

export function getStoredMenuOverrides(): MenuOverridesState {
  if (typeof window === "undefined") return EMPTY_MENU_OVERRIDES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MENU_OVERRIDES);
    if (!raw) return EMPTY_MENU_OVERRIDES;
    const parsed = JSON.parse(raw);
    return {
      overrides: parsed.overrides || {},
      deletedIds: Array.isArray(parsed.deletedIds) ? parsed.deletedIds : [],
      customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
      customCategories: Array.isArray(parsed.customCategories) ? parsed.customCategories : [],
    };
  } catch {
    return EMPTY_MENU_OVERRIDES;
  }
}

export function cacheMenuOverrides(state: MenuOverridesState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_MENU_OVERRIDES, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export async function fetchMenuOverridesFromServer(): Promise<MenuOverridesState> {
  try {
    const res = await fetch(`/api/menu?t=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });
    if (res.ok) {
      const data = await res.json();
      const normalized: MenuOverridesState = {
        overrides: data.overrides || {},
        deletedIds: Array.isArray(data.deletedIds) ? data.deletedIds : [],
        customItems: Array.isArray(data.customItems) ? data.customItems : [],
        customCategories: Array.isArray(data.customCategories) ? data.customCategories : [],
      };
      cacheMenuOverrides(normalized);
      return normalized;
    }
  } catch (err) {
    console.warn("Could not fetch menu overrides:", err);
  }
  return getStoredMenuOverrides();
}

export async function saveMenuOverridesToServer(
  nextState: MenuOverridesState
): Promise<MenuOverridesState> {
  cacheMenuOverrides(nextState);
  try {
    const res = await fetch("/api/menu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nextState),
    });
    if (res.ok) {
      const json = await res.json();
      const saved = json.state || nextState;
      cacheMenuOverrides(saved);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("cafe7_menu_updated"));
      }
      return saved;
    }
  } catch (err) {
    console.error("Failed to persist menu overrides:", err);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cafe7_menu_updated"));
  }
  return nextState;
}
