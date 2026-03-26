/** Sage-accented light-theme tokens for Tests module */
export const T = {
  teal:      "#4A7C6F",      // sage — primary accent
  tealLight: "#E2EFEC",      // sage-tint
  tealDark:  "#376058",      // sage pill text
  ink:       "#1E1E1C",      // text-heading
  inkMid:    "#3C3B38",      // text-body
  muted:     "#6E6C66",      // text-secondary
  border:    "#E4E2DC",      // border
  surface:   "#F5F4F0",      // bg-page
  white:     "#FFFFFF",      // bg-card
  green:     "#4A7C6F",      // sage
  greenBg:   "#E2EFEC",      // sage-tint
  red:       "#A06060",      // clay
  redBg:     "#F0E4E4",      // clay-tint
  amber:     "#8C7355",      // walnut
  amberBg:   "#EEE6DA",      // walnut-tint
};

export const TABS = [
  { id: "standardized" as const, label: "Standardized" },
  { id: "inschool" as const, label: "In-School" },
];

export interface TestPreset {
  name: string;
  maxScore: number;
  subjectAreas: string[];
}

export const TEST_PRESETS: TestPreset[] = [
  { name: "SAT", maxScore: 1600, subjectAreas: ["Math", "Reading & Writing"] },
  { name: "ACT", maxScore: 36, subjectAreas: ["English", "Math", "Reading", "Science"] },
  { name: "PSAT", maxScore: 1520, subjectAreas: ["Math", "Reading & Writing"] },
  { name: "AP", maxScore: 5, subjectAreas: [] },
  { name: "EIKEN", maxScore: 3000, subjectAreas: ["Reading", "Listening", "Writing", "Speaking"] },
  { name: "TOEFL", maxScore: 120, subjectAreas: ["Reading", "Listening", "Speaking", "Writing"] },
  { name: "IELTS", maxScore: 9, subjectAreas: ["Listening", "Reading", "Writing", "Speaking"] },
];

export const SCORE_LINE_COLORS = [
  "#4A7C6F", "#5A7FA8", "#7B6B8A", "#8C7355",
  "#A06060", "#8C6070", "#5A8FA0", "#6A8C55",
];

export const SUBJECT_COLORS: Record<string, string> = {
  DATA_SCIENCE: "#5A7FA8",
  DEEP_LEARNING: "#7B6B8A",
  AP_CSA: "#4A7C6F",
  PHYSICS: "#8C7355",
  ALGEBRA_2: "#A06060",
  APUSH: "#8C6070",
  AP_LANG: "#5A8FA0",
  Math: "#5A7FA8",
  Science: "#4A7C6F",
  English: "#7B6B8A",
  History: "#8C7355",
  Language: "#8C6070",
};
