import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type PresetTheme =
  | "music-cover"
  | "cyberpunk-neon"
  | "emerald-luxury"
  | "midnight-void"
  | "retro-synthwave"
  | "golden-hour"
  | "obsidian-glass"
  | "vaporwave-dreams"
  | "arctic-aurora"
  | "sunset-boulevard"
  | "deep-space";

export interface PresetInfo {
  id: PresetTheme;
  name: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  accentGlow: string;
  bgGradient: string;
  cardBg: string;
  borderStyle: string;
  previewColors: [string, string, string];
}

export const PRESETS: PresetInfo[] = [
  {
    id: "music-cover",
    name: "Music Cover Ambient",
    tagline: "Dynamic vivid moving ambient mesh background generated from the active song cover",
    primaryColor: "#00f0ff",
    secondaryColor: "#a855f7",
    accentGlow: "rgba(0, 240, 255, 0.4)",
    bgGradient: "linear-gradient(135deg, #090912 0%, #120a24 50%, #050814 100%)",
    cardBg: "rgba(12, 16, 32, 0.65)",
    borderStyle: "1px solid rgba(255, 255, 255, 0.18)",
    previewColors: ["#00f0ff", "#a855f7", "#000000"],
  },
  {
    id: "cyberpunk-neon",
    name: "Cyberpunk Neon",
    tagline: "High-contrast futuristic electric cyan & magenta neon grid",
    primaryColor: "#00f0ff",
    secondaryColor: "#ff007f",
    accentGlow: "rgba(0, 240, 255, 0.4)",
    bgGradient: "linear-gradient(135deg, #0a0a16 0%, #15002b 50%, #001220 100%)",
    cardBg: "rgba(10, 15, 30, 0.75)",
    borderStyle: "1px solid rgba(0, 240, 255, 0.3)",
    previewColors: ["#00f0ff", "#ff007f", "#0a0a16"],
  },
  {
    id: "emerald-luxury",
    name: "Emerald Luxury",
    tagline: "Deep royal emerald with champagne gold glow & velvet glass",
    primaryColor: "#10b981",
    secondaryColor: "#f59e0b",
    accentGlow: "rgba(16, 185, 129, 0.35)",
    bgGradient: "linear-gradient(135deg, #022c22 0%, #064e3b 50%, #02201a 100%)",
    cardBg: "rgba(6, 40, 32, 0.75)",
    borderStyle: "1px solid rgba(245, 158, 11, 0.25)",
    previewColors: ["#10b981", "#f59e0b", "#022c22"],
  },
  {
    id: "midnight-void",
    name: "Midnight Void",
    tagline: "Ultra-dark obsidian black with deep violet aura",
    primaryColor: "#a855f7",
    secondaryColor: "#6366f1",
    accentGlow: "rgba(168, 85, 247, 0.35)",
    bgGradient: "linear-gradient(135deg, #030308 0%, #0f0b1e 50%, #05050f 100%)",
    cardBg: "rgba(12, 10, 24, 0.8)",
    borderStyle: "1px solid rgba(168, 85, 247, 0.25)",
    previewColors: ["#a855f7", "#6366f1", "#030308"],
  },
  {
    id: "retro-synthwave",
    name: "Retro Synthwave",
    tagline: "Outrun 80s dusk with vibrant pink sunset & grid luminescence",
    primaryColor: "#ff2a85",
    secondaryColor: "#ffe600",
    accentGlow: "rgba(255, 42, 133, 0.4)",
    bgGradient: "linear-gradient(135deg, #1b003a 0%, #3d0043 50%, #120024 100%)",
    cardBg: "rgba(35, 5, 55, 0.75)",
    borderStyle: "1px solid rgba(255, 42, 133, 0.3)",
    previewColors: ["#ff2a85", "#ffe600", "#1b003a"],
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    tagline: "Warm amber glow with luxurious bronze & cozy glass",
    primaryColor: "#f59e0b",
    secondaryColor: "#ef4444",
    accentGlow: "rgba(245, 158, 11, 0.4)",
    bgGradient: "linear-gradient(135deg, #241400 0%, #3e1f00 50%, #190c00 100%)",
    cardBg: "rgba(40, 20, 5, 0.75)",
    borderStyle: "1px solid rgba(245, 158, 11, 0.3)",
    previewColors: ["#f59e0b", "#ef4444", "#241400"],
  },
  {
    id: "obsidian-glass",
    name: "Obsidian Glass",
    tagline: "Sleek smoked dark glass with minimalist silver accents",
    primaryColor: "#e2e8f0",
    secondaryColor: "#94a3b8",
    accentGlow: "rgba(226, 232, 240, 0.25)",
    bgGradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #090d16 100%)",
    cardBg: "rgba(15, 23, 42, 0.75)",
    borderStyle: "1px solid rgba(255, 255, 255, 0.15)",
    previewColors: ["#e2e8f0", "#94a3b8", "#0f172a"],
  },
  {
    id: "vaporwave-dreams",
    name: "Vaporwave Dreams",
    tagline: "Soft lilac & pastel turquoise aesthetic paradise",
    primaryColor: "#38bdf8",
    secondaryColor: "#f472b6",
    accentGlow: "rgba(56, 189, 248, 0.35)",
    bgGradient: "linear-gradient(135deg, #0f1b2b 0%, #261633 50%, #0d1522 100%)",
    cardBg: "rgba(20, 25, 45, 0.75)",
    borderStyle: "1px solid rgba(56, 189, 248, 0.25)",
    previewColors: ["#38bdf8", "#f472b6", "#0f1b2b"],
  },
  {
    id: "arctic-aurora",
    name: "Arctic Aurora",
    tagline: "Northern polar cyan with crystalline ice blue luminescence",
    primaryColor: "#06b6d4",
    secondaryColor: "#3b82f6",
    accentGlow: "rgba(6, 182, 212, 0.4)",
    bgGradient: "linear-gradient(135deg, #041d24 0%, #083344 50%, #03141a 100%)",
    cardBg: "rgba(6, 40, 52, 0.75)",
    borderStyle: "1px solid rgba(6, 182, 212, 0.3)",
    previewColors: ["#06b6d4", "#3b82f6", "#041d24"],
  },
  {
    id: "sunset-boulevard",
    name: "Sunset Boulevard",
    tagline: "Fiery crimson bloom with energetic sunset coral warmth",
    primaryColor: "#ff4757",
    secondaryColor: "#ff6b81",
    accentGlow: "rgba(255, 71, 87, 0.4)",
    bgGradient: "linear-gradient(135deg, #2b060d 0%, #4a0e17 50%, #1c0308 100%)",
    cardBg: "rgba(45, 10, 18, 0.75)",
    borderStyle: "1px solid rgba(255, 71, 87, 0.3)",
    previewColors: ["#ff4757", "#ff6b81", "#2b060d"],
  },
  {
    id: "deep-space",
    name: "Deep Space",
    tagline: "Cosmic nebula indigo with glowing galaxy shimmer",
    primaryColor: "#818cf8",
    secondaryColor: "#c084fc",
    accentGlow: "rgba(129, 140, 248, 0.4)",
    bgGradient: "linear-gradient(135deg, #0b0f19 0%, #1e1b4b 50%, #090914 100%)",
    cardBg: "rgba(18, 20, 45, 0.75)",
    borderStyle: "1px solid rgba(129, 140, 248, 0.3)",
    previewColors: ["#818cf8", "#c084fc", "#0b0f19"],
  },
];

interface ThemePresetContextType {
  activePreset: PresetTheme;
  presetInfo: PresetInfo;
  setPreset: (preset: PresetTheme) => void;
  enableGlassBlur: boolean;
  setEnableGlassBlur: (enabled: boolean) => void;
}

const ThemePresetContext = createContext<ThemePresetContextType | undefined>(undefined);

export const ThemePresetProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activePreset, setActivePreset] = useState<PresetTheme>("cyberpunk-neon");
  const [enableGlassBlur, setEnableGlassBlur] = useState<boolean>(true);

  useEffect(() => {
    const savedPreset = localStorage.getItem("musicurse_preset_theme") as PresetTheme;
    if (savedPreset && PRESETS.some((p) => p.id === savedPreset)) {
      setActivePreset(savedPreset);
    }
  }, []);

  const setPreset = (preset: PresetTheme) => {
    setActivePreset(preset);
    localStorage.setItem("musicurse_preset_theme", preset);
  };

  const presetInfo = PRESETS.find((p) => p.id === activePreset) || PRESETS[0];

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--mc-primary", presetInfo.primaryColor);
    root.style.setProperty("--mc-secondary", presetInfo.secondaryColor);
    root.style.setProperty("--mc-accent-glow", presetInfo.accentGlow);
    root.style.setProperty("--mc-bg-gradient", presetInfo.bgGradient);
    root.style.setProperty("--mc-card-bg", presetInfo.cardBg);
    root.style.setProperty("--mc-border", presetInfo.borderStyle);

    root.style.setProperty("--preset-primary", presetInfo.primaryColor);
    root.style.setProperty("--preset-secondary", presetInfo.secondaryColor);
    root.style.setProperty("--preset-glow", presetInfo.accentGlow);
    root.style.setProperty("--preset-bg-gradient", presetInfo.bgGradient);
    root.style.setProperty("--preset-card-bg", presetInfo.cardBg);
    root.style.setProperty("--preset-border-style", presetInfo.borderStyle);
  }, [presetInfo]);

  useEffect(() => {
    document.documentElement.setAttribute("data-glass-blur", enableGlassBlur ? "true" : "false");
  }, [enableGlassBlur]);

  return (
    <ThemePresetContext.Provider
      value={{
        activePreset,
        presetInfo,
        setPreset,
        enableGlassBlur,
        setEnableGlassBlur,
      }}
    >
      {children}
    </ThemePresetContext.Provider>
  );
};

export const useThemePreset = () => {
  const context = useContext(ThemePresetContext);
  if (!context) {
    throw new Error("useThemePreset must be used within a ThemePresetProvider");
  }
  return context;
};
