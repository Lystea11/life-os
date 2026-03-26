/** Schedule module color tokens — light theme */
export const S = {
  accent: "#6E6C66",         // text-secondary — neutral schedule accent
  accentLight: "#ECEAE5",   // bg-sunken

  bg: "#FAFAF8",            // bg-base
  card: "#FFFFFF",          // bg-card
  border: "#E4E2DC",        // border

  ink: "#1E1E1C",           // text-heading
  inkMid: "#6E6C66",        // text-secondary
  muted: "#6E6C66",         // text-secondary

  green: "#4A7C6F",         // sage
  greenBg: "#E2EFEC",       // sage-tint
  red: "#A06060",           // clay
  redBg: "#F0E4E4",         // clay-tint
  blue: "#5A7FA8",          // blue
  blueBg: "#E0E9F3",        // blue-tint
  amber: "#8C7355",         // walnut
  amberBg: "#EEE6DA",       // walnut-tint
  teal: "#4A7C6F",          // sage
  purple: "#7B6B8A",        // muted purple
} as const;

/** Event color map — Notion color names → hex (design-token compliant) */
export const EVENT_COLORS: Record<string, string> = {
  blue: "#5A7FA8",
  green: "#4A7C6F",
  red: "#A06060",
  yellow: "#8C7355",
  orange: "#8C7355",
  purple: "#7B6B8A",
  pink: "#8C6070",
  gray: "#6E6C66",
  default: "#6E6C66",
};

export const HOUR_HEIGHT = 60; // px per hour in day/week view
export const HOURS = Array.from({ length: 24 }, (_, i) => i);
export const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAYS_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
