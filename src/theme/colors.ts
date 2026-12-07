import type { ResolvedTheme } from "@/context/AppPreferencesContext";

const light = {
  background: "#F1F6F9",
  surface: "#F7FAFC",
  text: "#2E6683",
  muted: "#536F80",
  accentText: "#456528",
  primaryButton: "#557832",
  border: "#D9E3E9",
  primary: "#789C49",
  primarySoft: "#E7EFE1",
  key: "#E8F0F5",
  danger: "#D83B32",
  clearKey: "#B91C1C",
  clearKeyPressed: "#991B1B",
  clearKeyText: "#FFFFFF",
  deleteKey: "#E5E7EB",
  deleteKeyPressed: "#D1D5DB",
  deleteKeyText: "#374151"
};

const dark = {
  background: "#11191E",
  surface: "#18242A",
  text: "#D8EAF3",
  muted: "#A0B4BF",
  accentText: "#B1D18A",
  primaryButton: "#557832",
  border: "#2B3A42",
  primary: "#9ABB69",
  primarySoft: "#293A29",
  key: "#202E35",
  danger: "#FF8A80",
  clearKey: "#DC2626",
  clearKeyPressed: "#B91C1C",
  clearKeyText: "#FFFFFF",
  deleteKey: "#E5E7EB",
  deleteKeyPressed: "#D1D5DB",
  deleteKeyText: "#374151"
};

export function colorsFor(theme: ResolvedTheme) {
  return theme === "dark" ? dark : light;
}
