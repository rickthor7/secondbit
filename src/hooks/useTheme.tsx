import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export type Theme = "light" | "dark";
export type ThemeMode = "light" | "dark" | "system";
export type AccentPresetId = "orange" | "emerald" | "blue" | "violet" | "teal" | "rose" | "custom";
export type FontFamilyId = "inter" | "jakarta" | "poppins" | "nunito" | "system";
export type FontSizeId = "sm" | "md" | "lg" | "xl";
export type RadiusStyleId = "sharp" | "default" | "rounded";
export type DensityId = "compact" | "comfortable" | "spacious";

export interface AppearanceSettings {
  themeMode: ThemeMode;
  accentPreset: AccentPresetId;
  customColor: string;
  fontFamily: FontFamilyId;
  fontSize: FontSizeId;
  radiusStyle: RadiusStyleId;
  density: DensityId;
  reduceMotion: boolean;
}

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  themeMode: "light",
  accentPreset: "orange",
  customColor: "#EE4D2D",
  fontFamily: "inter",
  fontSize: "md",
  radiusStyle: "default",
  density: "comfortable",
  reduceMotion: false,
};

export const ACCENT_PRESETS: Array<{
  id: Exclude<AccentPresetId, "custom">;
  label: string;
  color: string;
}> = [
  { id: "orange", label: "Oranye SecondBit", color: "#EE4D2D" },
  { id: "emerald", label: "Hijau Food Rescue", color: "#16A34A" },
  { id: "blue", label: "Biru Samudra", color: "#2563EB" },
  { id: "violet", label: "Ungu Kreatif", color: "#7C3AED" },
  { id: "teal", label: "Teal Segar", color: "#0D9488" },
  { id: "rose", label: "Mawar Hangat", color: "#E11D48" },
];

export const FONT_OPTIONS: Array<{
  id: FontFamilyId;
  label: string;
  preview: string;
  stack: string;
}> = [
  {
    id: "inter",
    label: "Inter",
    preview: "Modern & Netral",
    stack: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  {
    id: "jakarta",
    label: "Plus Jakarta Sans",
    preview: "Tajam & Profesional",
    stack: "'Plus Jakarta Sans', 'Inter', sans-serif",
  },
  {
    id: "poppins",
    label: "Poppins",
    preview: "Ramah & Geometris",
    stack: "'Poppins', 'Inter', sans-serif",
  },
  {
    id: "nunito",
    label: "Nunito",
    preview: "Lembut & Kasual",
    stack: "'Nunito', 'Inter', sans-serif",
  },
  {
    id: "system",
    label: "Sistem Bawaan",
    preview: "Cepat & Ringan",
    stack: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
];

export const FONT_SIZE_OPTIONS: Array<{
  id: FontSizeId;
  label: string;
  scaleLabel: string;
  rootPx: string;
  zoom: string;
}> = [
  { id: "sm", label: "Kecil", scaleLabel: "92%", rootPx: "14.7px", zoom: "0.94" },
  { id: "md", label: "Normal", scaleLabel: "100%", rootPx: "16px", zoom: "1" },
  { id: "lg", label: "Besar", scaleLabel: "108%", rootPx: "17.3px", zoom: "1.07" },
  { id: "xl", label: "Ekstra", scaleLabel: "116%", rootPx: "18.6px", zoom: "1.14" },
];

export const RADIUS_OPTIONS: Array<{
  id: RadiusStyleId;
  label: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
}> = [
  { id: "sharp", label: "Tegas", sm: "2px", md: "4px", lg: "6px", xl: "10px" },
  { id: "default", label: "Standar", sm: "6px", md: "10px", lg: "14px", xl: "20px" },
  { id: "rounded", label: "Bulat", sm: "10px", md: "16px", lg: "22px", xl: "28px" },
];

export const DENSITY_OPTIONS: Array<{
  id: DensityId;
  label: string;
  desc: string;
}> = [
  { id: "compact", label: "Padat", desc: "Lebih banyak info" },
  { id: "comfortable", label: "Nyaman", desc: "Seimbang (Default)" },
  { id: "spacious", label: "Lega", desc: "Ruang napas ekstra" },
];

const STORAGE_KEY = "secondbit-appearance";
const LEGACY_THEME_KEY = "secondbit-theme";

function normalizeHex(hex: string): string {
  const cleaned = hex.trim().replace(/[^0-9a-fA-F]/g, "");
  if (cleaned.length === 3) {
    return `#${cleaned
      .split("")
      .map((c) => c + c)
      .join("")}`.toUpperCase();
  }
  if (cleaned.length === 6) {
    return `#${cleaned}`.toUpperCase();
  }
  return "#EE4D2D";
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const safe = normalizeHex(hex).slice(1);
  return {
    r: parseInt(safe.slice(0, 2), 16),
    g: parseInt(safe.slice(2, 4), 16),
    b: parseInt(safe.slice(4, 6), 16),
  };
}

function mixHex(hexA: string, hexB: string, weightA: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.min(1, Math.max(0, weightA));
  const mix = (c1: number, c2: number) => Math.round(c1 * w + c2 * (1 - w));
  const toHex = (n: number) => n.toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex(mix(a.r, b.r))}${toHex(mix(a.g, b.g))}${toHex(mix(a.b, b.b))}`;
}

function getSystemTheme(): Theme {
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

function loadInitialSettings(): AppearanceSettings {
  if (typeof window === "undefined") return DEFAULT_APPEARANCE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppearanceSettings>;
      return {
        ...DEFAULT_APPEARANCE,
        ...parsed,
        customColor: normalizeHex(parsed.customColor || DEFAULT_APPEARANCE.customColor),
      };
    }
    const legacyTheme = localStorage.getItem(LEGACY_THEME_KEY);
    if (legacyTheme === "dark" || legacyTheme === "light") {
      return { ...DEFAULT_APPEARANCE, themeMode: legacyTheme };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_APPEARANCE;
}

interface ThemeContextType {
  theme: Theme;
  settings: AppearanceSettings;
  activeAccentColor: string;
  isDrawerOpen: boolean;
  openAppearance: () => void;
  closeAppearance: () => void;
  toggleTheme: () => void;
  updateSettings: (patch: Partial<AppearanceSettings>) => void;
  resetSettings: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  settings: DEFAULT_APPEARANCE,
  activeAccentColor: DEFAULT_APPEARANCE.customColor,
  isDrawerOpen: false,
  openAppearance: () => {},
  closeAppearance: () => {},
  toggleTheme: () => {},
  updateSettings: () => {},
  resetSettings: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppearanceSettings>(loadInitialSettings);
  const [systemTheme, setSystemTheme] = useState<Theme>(getSystemTheme);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? "dark" : "light");
    };
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  const resolvedTheme: Theme =
    settings.themeMode === "system" ? systemTheme : settings.themeMode;

  const activeAccentColor =
    settings.accentPreset === "custom"
      ? normalizeHex(settings.customColor)
      : ACCENT_PRESETS.find((p) => p.id === settings.accentPreset)?.color || "#EE4D2D";

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", resolvedTheme);
    root.setAttribute("data-font-size", settings.fontSize);
    root.setAttribute("data-density", settings.density);
    root.setAttribute("data-reduce-motion", settings.reduceMotion ? "true" : "false");

    // 1. Accent Colors
    const baseHex = activeAccentColor;
    const { r, g, b } = hexToRgb(baseHex);
    if (resolvedTheme === "dark") {
      root.style.setProperty("--primary", mixHex(baseHex, "#FFFFFF", 0.88));
      root.style.setProperty("--primary-dark", baseHex);
      root.style.setProperty("--primary-light", mixHex(baseHex, "#0F1216", 0.18));
      root.style.setProperty("--primary-lighter", mixHex(baseHex, "#0F1216", 0.11));
      root.style.setProperty("--secondary", mixHex(baseHex, "#FFFFFF", 0.78));
      root.style.setProperty("--secondary-light", mixHex(baseHex, "#0F1216", 0.15));
      root.style.setProperty(
        "--shadow-card-hover",
        `0 12px 24px -6px rgba(${r}, ${g}, ${b}, 0.24), 0 4px 12px rgba(0, 0, 0, 0.5)`
      );
    } else {
      root.style.setProperty("--primary", baseHex);
      root.style.setProperty("--primary-dark", mixHex(baseHex, "#000000", 0.84));
      root.style.setProperty("--primary-light", mixHex(baseHex, "#FFFFFF", 0.1));
      root.style.setProperty("--primary-lighter", mixHex(baseHex, "#FFFFFF", 0.05));
      root.style.setProperty("--secondary", mixHex(baseHex, "#FFFFFF", 0.84));
      root.style.setProperty("--secondary-light", mixHex(baseHex, "#FFFFFF", 0.09));
      root.style.setProperty(
        "--shadow-card-hover",
        `0 12px 24px -6px rgba(${r}, ${g}, ${b}, 0.15), 0 4px 10px -2px rgba(0, 0, 0, 0.06)`
      );
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", baseHex);
    }

    // 2. Font Family
    const fontConfig = FONT_OPTIONS.find((f) => f.id === settings.fontFamily) || FONT_OPTIONS[0];
    root.style.setProperty("--font-family", fontConfig.stack);

    // 3. Font Size / Scale
    const sizeConfig = FONT_SIZE_OPTIONS.find((s) => s.id === settings.fontSize) || FONT_SIZE_OPTIONS[1];
    root.style.fontSize = sizeConfig.rootPx;
    root.style.setProperty("--ui-zoom", sizeConfig.zoom);

    // 4. Radius Style
    const radiusConfig = RADIUS_OPTIONS.find((rad) => rad.id === settings.radiusStyle) || RADIUS_OPTIONS[1];
    root.style.setProperty("--radius-sm", radiusConfig.sm);
    root.style.setProperty("--radius-md", radiusConfig.md);
    root.style.setProperty("--radius-lg", radiusConfig.lg);
    root.style.setProperty("--radius-xl", radiusConfig.xl);

    // Persist
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      localStorage.setItem(LEGACY_THEME_KEY, resolvedTheme);
    } catch {
      // ignore storage errors
    }
  }, [settings, resolvedTheme, activeAccentColor]);

  const toggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      themeMode: resolvedTheme === "light" ? "dark" : "light",
    }));
  };

  const updateSettings = (patch: Partial<AppearanceSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...patch,
      ...(patch.customColor ? { customColor: normalizeHex(patch.customColor) } : {}),
    }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_APPEARANCE);
  };

  return (
    <ThemeContext.Provider
      value={{
        theme: resolvedTheme,
        settings,
        activeAccentColor,
        isDrawerOpen,
        openAppearance: () => setIsDrawerOpen(true),
        closeAppearance: () => setIsDrawerOpen(false),
        toggleTheme,
        updateSettings,
        resetSettings,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
