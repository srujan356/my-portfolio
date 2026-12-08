export type BjorkTone = "light" | "dark";

export const BJORK_PALETTE = {
  light: {
    background: "#ffffff",
    text: "#121416",
    muted: "#5f6761",
    accent: "#3954ff",
    accentInk: "#3954ff",
  },
  dark: {
    background: "#111315",
    text: "#f5f5f5",
    muted: "#a8a8ad",
    accent: "#8b9aff",
    accentInk: "#8b9aff",
  },
} as const;
