export const lightTheme = {
  /* Brand */
  primary: "#FF3B7F",
  primaryForeground: "#FFFFFF",

  accent: "#7B61FF",
  accentForeground: "#FFFFFF",

  /* App */
  background: "#FFFFFF",
  foreground: "#18181B",

  card: "#FFFFFF",
  cardForeground: "#18181B",

  secondary: "#F5F5F8",
  secondaryForeground: "#52525B",

  muted: "#ECECF2",
  mutedForeground: "#71717A",

  border: "#E7E7EC",
  input: "#F4F4F7",

  /* States */
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",

  /* Dating */
  online: "#34C759",
  offline: "#A1A1AA",

  verified: "#3B82F6",

  like: "#FF3B7F",
  superLike: "#7B61FF",
  boost: "#FF9F43",

  /* Chips */
  chip: "#F7F3FF",
  chipBorder: "#D9CFFF",
  chipText: "#7B61FF",

  /* Navigation */
  tabActive: "#FF3B7F",
  tabInactive: "#9CA3AF",

  /* Misc */
  progress: "#FF3B7F",

  achievementGold: "#F6C344",
  achievementSilver: "#BFC5CF",
  achievementBronze: "#C7834F",

  gradientStart: "#FF3B7F",
  gradientEnd: "#FF6AA2",

  purpleLight: "#F5F0FF",
  purple: "#7B61FF",
  purpleDark: "#6048E8",

  pinkLight: "#FFF0F6",
  pink: "#FF3B7F",
  pinkDark: "#E92E6F",

  greenLight: "#EAFBF0",
  blueLight: "#EEF5FF",

  overlay: "rgba(0,0,0,0.45)",
  shadow: "rgba(0,0,0,0.08)",
  barStyle: "dark-content",
} as const;

export type Theme = typeof lightTheme;