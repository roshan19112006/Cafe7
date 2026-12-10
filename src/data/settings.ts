export type StoreStatusMode = "regular" | "extended" | "early-close" | "closed";

export interface StoreHoursSettings {
  daysLabel: string;
  regularHours: string;
  weekendDaysLabel: string;
  weekendHours: string;
  statusMode: StoreStatusMode;
  specialNotice: string;
  updatedAt: string;
}

export const DEFAULT_STORE_HOURS: StoreHoursSettings = {
  daysLabel: "Sun – Wed",
  regularHours: "10:00 AM – 10:00 PM",
  weekendDaysLabel: "Thu, Fri & Sat",
  weekendHours: "10:00 AM – 12:00 AM (Midnight)",
  statusMode: "regular",
  specialNotice: "",
  updatedAt: "",
};

const STORAGE_KEY_SETTINGS = "cafe7_store_settings_v2";

export function getStoredSettings(): StoreHoursSettings {
  if (typeof window === "undefined") return DEFAULT_STORE_HOURS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return DEFAULT_STORE_HOURS;
    return { ...DEFAULT_STORE_HOURS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STORE_HOURS;
  }
}

export function cacheSettings(settings: StoreHoursSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export async function fetchSettingsFromServer(): Promise<StoreHoursSettings> {
  try {
    const res = await fetch(`/api/settings?t=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.regularHours === "string") {
        const merged = { ...DEFAULT_STORE_HOURS, ...data };
        cacheSettings(merged);
        return merged;
      }
    }
  } catch (err) {
    console.warn("Could not fetch store settings:", err);
  }
  return getStoredSettings();
}

export async function saveSettingsToServer(
  settings: StoreHoursSettings
): Promise<StoreHoursSettings> {
  const payload = { ...settings, updatedAt: new Date().toISOString() };
  cacheSettings(payload);
  try {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const json = await res.json();
      const saved = { ...DEFAULT_STORE_HOURS, ...(json.settings || payload) };
      cacheSettings(saved);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("cafe7_settings_updated"));
      }
      return saved;
    }
  } catch (err) {
    console.error("Failed to save settings:", err);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cafe7_settings_updated"));
  }
  return payload;
}
