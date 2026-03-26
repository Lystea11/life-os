// ─── Light-theme brand tokens (warm palette + walnut accent) ──────────────────
export const C = {
  coral:      "#8C7355",      // walnut — primary accent
  coralLight: "#EEE6DA",      // walnut-tint
  coralDark:  "#7A6449",      // walnut-dark
  ink:        "#1E1E1C",      // text-heading
  inkMid:     "#3C3B38",      // text-body
  muted:      "#6E6C66",      // text-secondary
  border:     "#E4E2DC",      // border
  surface:    "#F5F4F0",      // bg-page
  white:      "#FFFFFF",      // bg-card
  green:      "#4A7C6F",      // sage — success/income
  greenBg:    "#E2EFEC",      // sage-tint
  red:        "#A06060",      // clay — error/expense
  redBg:      "#F0E4E4",      // clay-tint
  amber:      "#8C7355",      // walnut — warning
  amberBg:    "#EEE6DA",      // walnut-tint
  blue:       "#5A7FA8",      // blue — info/links
  blueBg:     "#E0E9F3",      // blue-tint
};

export const PIE_COLORS = [
  C.coral, "#5A7FA8", "#4A7C6F", "#8C7355", "#7B6B8A",
  "#5A8FA0", "#A06060", "#6A8C55", "#8C6860", "#5878A0",
];

export const MONTHS = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec",
];

export const EXPENSE_CATS = [
  "Food","Transport","Entertainment","School","Games",
  "Shopping","Subscriptions","Health","Technology",
  "Travel","Gifts","Other",
];

export const INCOME_CATS = [
  "Allowance","Part-time Job","Freelance","Gifts","Sales","Investment Income","Other Income",
];

export const INVESTING_CATS = [
  "S&P 500","Crypto","HYSA","Staking","Index Funds","Other Investments",
];

export const DEFAULT_GOALS = [
  { category: "invest_pct_goal", budget: 30 },
];
