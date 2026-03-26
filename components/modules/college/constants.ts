import type { AdmissionTier, CollegeStatus, DeadlineType, EssayStatus } from "@/types/college";

/** Blue-accented light-theme tokens for College module */
export const K = {
  indigo:      "#5A7FA8",      // blue — primary accent
  indigoLight: "#E0E9F3",      // blue-tint
  indigoDark:  "#4D6E94",      // blue-dark
  ink:         "#1E1E1C",      // text-heading
  inkMid:      "#3C3B38",      // text-body
  muted:       "#6E6C66",      // text-secondary
  border:      "#E4E2DC",      // border
  surface:     "#F5F4F0",      // bg-page
  white:       "#FFFFFF",      // bg-card
  green:       "#4A7C6F",      // sage
  greenBg:     "#E2EFEC",      // sage-tint
  red:         "#A06060",      // clay
  redBg:       "#F0E4E4",      // clay-tint
  amber:       "#8C7355",      // walnut
  amberBg:     "#EEE6DA",      // walnut-tint
  blue:        "#5A7FA8",      // blue
  blueBg:      "#E0E9F3",      // blue-tint
};

export const TIER_COLORS: Record<AdmissionTier, { bg: string; text: string; border: string }> = {
  Safety:        { bg: "#E2EFEC", text: "#376058", border: "#C4DED8" },
  Target:        { bg: "#E0E9F3", text: "#3D5F80", border: "#C0D3E7" },
  Reach:         { bg: "#EEE6DA", text: "#6B5540", border: "#DDD0BF" },
  "Super reach": { bg: "#F0E4E4", text: "#804848", border: "#E8D0D0" },
};

export const DEADLINE_TYPE_LABELS: Record<DeadlineType, string> = {
  ed: "ED",
  ea: "EA",
  rd: "RD",
  scholarship: "Scholarship",
};

export const DEADLINE_TYPE_COLORS: Record<DeadlineType, string> = {
  ed: "#7B6B8A",
  ea: "#5A7FA8",
  rd: "#4A7C6F",
  scholarship: "#8C7355",
};

export const ESSAY_STATUS_CONFIG: Record<EssayStatus, { label: string; color: string; bg: string }> = {
  not_started: { label: "Not Started", color: "#6E6C66", bg: "#ECEAE5" },
  drafting:    { label: "Drafting", color: "#6B5540", bg: "#EEE6DA" },
  reviewing:   { label: "Reviewing", color: "#3D5F80", bg: "#E0E9F3" },
  done:        { label: "Done", color: "#376058", bg: "#E2EFEC" },
};

export const COUNTRY_FLAGS: Record<string, string> = {
  USA: "\u{1F1FA}\u{1F1F8}",
  Canada: "\u{1F1E8}\u{1F1E6}",
  Switzerland: "\u{1F1E8}\u{1F1ED}",
  Netherlands: "\u{1F1F3}\u{1F1F1}",
  France: "\u{1F1EB}\u{1F1F7}",
  UK: "\u{1F1EC}\u{1F1E7}",
};

export const REGION_MAP: Record<string, string> = {
  USA: "USA",
  Canada: "Canada",
  Switzerland: "Europe",
  Netherlands: "Europe",
  France: "Europe",
  UK: "Europe",
};

export const DEFAULT_REQUIREMENTS = [
  "Added to application portal",
  "Sent test scores",
  "Completed supplements",
  "Teacher rec 1 requested",
  "Teacher rec 2 requested",
  "Additional materials submitted",
  "Application submitted",
];

// ── Scorecard lookup maps ──

export const OWNERSHIP_LABELS: Record<number, string> = {
  1: "Public",
  2: "Private nonprofit",
  3: "Private for-profit",
};

export const LOCALE_LABELS: Record<number, string> = {
  11: "City: Large",
  12: "City: Midsize",
  13: "City: Small",
  21: "Suburb: Large",
  22: "Suburb: Midsize",
  23: "Suburb: Small",
  31: "Town: Fringe",
  32: "Town: Distant",
  33: "Town: Remote",
  41: "Rural: Fringe",
  42: "Rural: Distant",
  43: "Rural: Remote",
};

export const TEST_REQ_LABELS: Record<number, string> = {
  1: "Required",
  2: "Recommended",
  3: "Neither required nor recommended",
  5: "Considered but not required",
};

export const DEFAULT_PORTALS = [
  { name: "Common App", slug: "common-app" },
  { name: "Coalition", slug: "coalition" },
  { name: "ApplyTexas", slug: "applytexas" },
  { name: "UC Application", slug: "uc-application" },
  { name: "QuestBridge", slug: "questbridge" },
];

export const DEMOGRAPHICS_LABELS: { key: string; label: string; color: string }[] = [
  { key: "white", label: "White", color: "#5A7FA8" },
  { key: "black", label: "Black", color: "#A06060" },
  { key: "hispanic", label: "Hispanic", color: "#8C7355" },
  { key: "asian", label: "Asian", color: "#4A7C6F" },
  { key: "aian", label: "AIAN", color: "#7B6B8A" },
  { key: "nhpi", label: "NHPI", color: "#5A8FA0" },
  { key: "two_or_more", label: "Two+", color: "#8C7355" },
  { key: "nonresident", label: "Intl", color: "#6A7B8A" },
  { key: "unknown", label: "Unknown", color: "#6E6C66" },
];

export const STATUS_COLORS: Record<CollegeStatus, { label: string; color: string; bg: string }> = {
  researching: { label: "Researching", color: "#6E6C66", bg: "#ECEAE5" },
  applying:    { label: "Applying", color: "#3D5F80", bg: "#E0E9F3" },
  applied:     { label: "Applied", color: "#5A7FA8", bg: "#E0E9F3" },
  accepted:    { label: "Accepted", color: "#376058", bg: "#E2EFEC" },
  rejected:    { label: "Rejected", color: "#804848", bg: "#F0E4E4" },
  waitlisted:  { label: "Waitlisted", color: "#6B5540", bg: "#EEE6DA" },
  enrolled:    { label: "Enrolled", color: "#376058", bg: "#E2EFEC" },
};
