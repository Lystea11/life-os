// ─── Edsby raw API response shapes ──────────────────────────────────────────

/**
 * Raw grade entry keyed by nid (assignment ID).
 * Variant A: standards-based (g is object, cols has standard codes)
 * Variant B: yes/no (g is number, cols has "0":"Y"|"N")
 * Variant C: status-only (just r field, no g/cols/a)
 */
export interface EdsbyRawGrade {
  cols?: Record<string, string>;        // strand key → letter code ("e","p","Y","N", etc.)
  g?: number | Record<string, number>;  // numeric score: flat number or per-strand (0-1000)
  a?: string;                           // graded date timestamp
  v?: number;                           // visible/valid flag
  u?: number;                           // updated/unread flag
  la?: number;                          // 1 = late, 2 = missing
  c?: string;                           // teacher comment
  r?: string;                           // status code (Variant C, e.g. "4")
}

/**
 * Term entry keyed by rid (record ID).
 * Contains assignment metadata — JOIN on nid to match grades.
 */
export interface EdsbyRawTerm {
  nid: number;                                    // assignment ID (join key to grades)
  name: string;                                   // assignment name
  type?: string;                                  // "Major", "Minor", "Evidence of Learning", "3", "15"
  scheme?: string;                                // "gs_standards_HSproficiency", "gs_yesno", etc.
  summative?: string;                             // "1" = counts toward average, "0" = doesn't
  thread?: number;                                // parent unit nid (links to nodesubtype==4 term)
  graded?: number | string;
  published?: number | string;
  esubmit?: number;                               // electronic submission enabled
  cdate?: string;                                 // created date
  sdate?: string;                                 // assigned date
  date?: string;                                  // scheduled date
  duedate?: string;                               // due date
  columns?: Record<string, unknown> | boolean;
  weighting?: Record<string, number> | boolean;   // per-standard weights, e.g. {"5800:Process":100}
  state?: string;                                 // assignment state
  standards?: string;                             // comma-separated standard codes
  strands?: { name: string; key: string }[];      // strand/skill definitions
  nodetype?: number;
  nodesubtype?: number;                           // 3/102 = assignment, 4 = unit, 24 = reporting period
  rid: number;
  description?: string;                           // assignment description/instructions
}

/** Learning standard from gradebook.learningstandards dictionary. */
export interface EdsbyLearningStandard {
  nid?: number;
  name?: string;       // short name, e.g. "Process"
  title: string;       // full title, e.g. "Reflection on Process"
  fullcode?: string;   // standard code, e.g. "5800:Process"
  course?: string;     // course prefix, e.g. "5800"
  type?: string;       // e.g. "content"
  nodesubtype?: number;
  rid?: number;
}

/** Per-assignment task status from gradeHeader.assessments. */
export interface EdsbyAssessmentHeader {
  nid?: number;
  taskStatus?: number;   // 7, 10 = completed, etc.
  rid?: number;
  nodesubtype?: number;
}

/** Inner loaddata structure. */
export interface EdsbyLoadData {
  grades: Record<string, EdsbyRawGrade>;
  gradebook: {
    terms: Record<string, EdsbyRawTerm>;
    learningstandards?: Record<string, EdsbyLearningStandard>;
    CourseID?: string;
    GBMapScheme?: string;
    GBAverages?: string;
    decayConstant?: number;
  };
}

/** Per-slice data structure (MyWorkStudent format). */
export interface EdsbySliceData {
  loaddata: EdsbyLoadData;
  gradeHeader?: {
    assessments?: Record<string, EdsbyAssessmentHeader>;
  };
  assignmentExtraData?: Record<string, unknown>;
  courseTitle?: string;
  mobileHeader?: string;
  nid?: number;
}

/**
 * Full API response. Inner data lives at:
 *   slices[0].data.loaddata.grades
 *   slices[0].data.loaddata.gradebook.terms
 *   slices[0].data.loaddata.gradebook.learningstandards
 *   slices[0].data.gradeHeader.assessments
 */
export interface EdsbyRawResponse {
  ok?: boolean;
  class?: string;
  data?: {
    slices: { data: EdsbySliceData }[];
  };
  // Allow top-level slices too (exported JSON format)
  slices?: { data: EdsbySliceData }[];
}

// ─── Parsed assignment types ────────────────────────────────────────────────

export type AssignmentType = "major" | "minor" | "formative";

/** How the grade payload was shaped in the raw JSON. */
export type GradeKind = "standards" | "yesno" | "status_only" | "empty";

export interface Strand {
  key: string;
  label: string;
  letterCode: string;
  score: number;
  maxScore: number;
  percentage: number;
  weight?: number;        // from term.weighting[key], e.g. 100
}

export interface EdsByAssignment {
  id: string;            // nid (assignment ID)
  classId: string;
  title: string;         // from term.name
  description?: string;  // from term.description
  assignmentType: AssignmentType;  // derived from type/scheme fields
  gradeKind: GradeKind;           // how the grade was shaped (standards/yesno/status_only/empty)
  gradedDate: string;    // from grade.a
  dueDate?: string;      // from term.duedate
  isLate: boolean;       // from grade.la === 1
  isMissing: boolean;    // from grade.la === 2
  strands: Strand[];
  teacherComment?: string;  // from grade.c
  overallLetterCode?: string;
  // MyWorkStudent fields
  typeRaw?: string;                // raw type field from term (e.g. "MAJOR", "MINOR", "3", "15")
  summative?: boolean;             // true = counts toward platform average
  scheme?: string;                 // grading scheme id (e.g. "gs_standards_HSproficiency")
  unitName?: string;               // parent unit name (from thread → nodesubtype==4)
  unitId?: string;                 // parent unit nid
  taskStatus?: number;             // from gradeHeader.assessments
  nodesubtype?: number;            // 3 or 102 (assignment subtypes)
  standardCodes?: string[];        // parsed from term.standards CSV
  courseTitle?: string;             // from root.courseTitle
  strandWeights?: Record<string, number>;  // raw weighting map from term
}

// ─── Class metadata ─────────────────────────────────────────────────────────

export const CLASS_IDS = [
  "DATA_SCIENCE",
  "DEEP_LEARNING",
  "AP_CSA",
  "PHYSICS",
  "ALGEBRA_2",
  "APUSH",
  "AP_LANG",
] as const;

export type ClassId = (typeof CLASS_IDS)[number];

export const CLASS_DISPLAY_NAMES: Record<ClassId, string> = {
  DATA_SCIENCE: "Data Science",
  DEEP_LEARNING: "Deep Learning",
  AP_CSA: "AP Computer Science A",
  PHYSICS: "Physics",
  ALGEBRA_2: "Algebra 2",
  APUSH: "AP US History",
  AP_LANG: "AP Language & Composition",
};

// ─── Letter tier config ─────────────────────────────────────────────────────

export interface LetterTier {
  code: string;
  label: string;
  color: string;
  bg: string;
  score: number;
}

/**
 * Letter tiers ordered worst → best:
 *   B (Beginning) → A (Approaching) → AH (Approaching High)
 *   → P (Proficient) → PH (Proficient High) → E (Exemplary)
 *
 * Colors form a red→orange→amber→blue→teal→green gradient.
 * "i" (Incomplete) is a special non-performance code.
 */
export const LETTER_TIERS: Record<string, LetterTier> = {
  i:  { code: "i",  label: "Incomplete",        color: "#71717a", bg: "rgba(113,113,122,0.15)", score: 0    },
  b:  { code: "b",  label: "Beginning",          color: "#ef4444", bg: "rgba(239,68,68,0.15)",  score: 100  },
  a:  { code: "a",  label: "Approaching",        color: "#f97316", bg: "rgba(249,115,22,0.15)", score: 500  },
  ap: { code: "ap", label: "Approaching High",   color: "#f59e0b", bg: "rgba(245,158,11,0.15)", score: 630  },
  ah: { code: "ah", label: "Approaching High",   color: "#f59e0b", bg: "rgba(245,158,11,0.15)", score: 630  },
  p:  { code: "p",  label: "Proficient",         color: "#3b82f6", bg: "rgba(59,130,246,0.15)", score: 750  },
  ph: { code: "ph", label: "Proficient High",    color: "#14b8a6", bg: "rgba(20,184,166,0.15)", score: 880  },
  e:  { code: "e",  label: "Exemplary",          color: "#10b981", bg: "rgba(16,185,129,0.15)", score: 1000 },
};

/** Standard letter codes used for graded assignments (not formatives). */
export const GRADED_LETTER_CODES = new Set(["e", "ph", "p", "ap", "ah", "a", "b", "i"]);

/** Letter display labels. */
export const LETTER_DISPLAY: Record<string, string> = {
  e: "E",
  ph: "PH",
  p: "P",
  ap: "AH",
  ah: "AH",
  a: "A",
  b: "B",
  i: "I",
};

/**
 * @deprecated Use `computeAFGrade` instead for A-F letter grades.
 * Compute the dominant letter grade from major assignments' strands.
 * Returns the most-frequent letter code across all major strands.
 */
export function classLetterGrade(assignments: EdsByAssignment[]): string | null {
  const majors = assignments.filter((a) => a.assignmentType === "major");
  const strands = majors.flatMap((a) => a.strands).filter((s) => GRADED_LETTER_CODES.has(normalizeLetterCode(s.letterCode)));
  if (!strands.length) return null;

  const counts: Record<string, number> = {};
  for (const s of strands) {
    const code = normalizeLetterCode(s.letterCode);
    counts[code] = (counts[code] || 0) + 1;
  }
  // Pick most frequent; on tie, pick the higher-scoring one
  return Object.entries(counts)
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return (LETTER_TIERS[b[0]]?.score ?? 0) - (LETTER_TIERS[a[0]]?.score ?? 0);
    })[0][0];
}

// ─── Letter code normalization ──────────────────────────────────────────────

/** Normalize a letter code to lowercase for consistent LETTER_TIERS lookup. */
export function normalizeLetterCode(code: string): string {
  return code.toLowerCase();
}

// ─── A-F Grade System ───────────────────────────────────────────────────────

export interface AFGrade {
  letter: string;
  numericScore: number;
  color: string;
  bg: string;
}

/**
 * A-F thresholds ordered high→low.
 * Anchors: all E(1000)=A+, 2PH+1E(920)≈A, all PH(880)=B+, all P(750)=B
 */
export const AF_THRESHOLDS: { letter: string; min: number }[] = [
  { letter: "A+", min: 950 },
  { letter: "A",  min: 920 },
  { letter: "A-", min: 900 },
  { letter: "B+", min: 850 },
  { letter: "B",  min: 730 },
  { letter: "B-", min: 680 },
  { letter: "C+", min: 600 },
  { letter: "C",  min: 530 },
  { letter: "C-", min: 450 },
  { letter: "D",  min: 300 },
  { letter: "F",  min: 0   },
];

export const AF_COLORS: Record<string, { color: string; bg: string }> = {
  "A+": { color: "#10b981", bg: "rgba(16,185,129,0.15)" },
  "A":  { color: "#10b981", bg: "rgba(16,185,129,0.15)" },
  "A-": { color: "#10b981", bg: "rgba(16,185,129,0.15)" },
  "B+": { color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  "B":  { color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  "B-": { color: "#3b82f6", bg: "rgba(59,130,246,0.15)" },
  "C+": { color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  "C":  { color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  "C-": { color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
  "D":  { color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
  "F":  { color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
};

/** Map a numeric score (0-1000) to an A-F letter. */
export function scoreToAFLetter(score: number): string {
  for (const t of AF_THRESHOLDS) {
    if (score >= t.min) return t.letter;
  }
  return "F";
}

/**
 * Compute an A-F grade from major assignments.
 * Uses per-strand scores with recency weighting (oldest=1.0, newest=1.15).
 * Groups strands by key, averages per strand, then weighted average across strands.
 */
export function computeAFGrade(assignments: EdsByAssignment[]): AFGrade | null {
  const majors = assignments
    .filter((a) => a.assignmentType === "major")
    .filter((a) => a.strands.some((s) => GRADED_LETTER_CODES.has(normalizeLetterCode(s.letterCode))));

  if (!majors.length) return null;

  // Sort oldest → newest by gradedDate (or dueDate fallback)
  const sorted = [...majors].sort((a, b) => {
    const da = a.gradedDate || a.dueDate || "";
    const db = b.gradedDate || b.dueDate || "";
    return da.localeCompare(db);
  });

  // Compute recency weight: linear ramp from 1.0 (oldest) to 1.15 (newest)
  const n = sorted.length;
  const recencyWeights = sorted.map((_, i) =>
    n === 1 ? 1.0 : 1.0 + 0.15 * (i / (n - 1))
  );

  // Collect weighted scores per strand key
  const strandScores: Record<string, { totalScore: number; totalWeight: number }> = {};

  for (let i = 0; i < sorted.length; i++) {
    const rw = recencyWeights[i];
    for (const strand of sorted[i].strands) {
      const code = normalizeLetterCode(strand.letterCode);
      if (!GRADED_LETTER_CODES.has(code)) continue;

      const key = strand.key;
      if (!strandScores[key]) strandScores[key] = { totalScore: 0, totalWeight: 0 };
      strandScores[key].totalScore += strand.score * rw;
      strandScores[key].totalWeight += rw;
    }
  }

  const strandKeys = Object.keys(strandScores);
  if (!strandKeys.length) return null;

  // Average score across strands (equal weight per strand)
  let totalScore = 0;
  for (const key of strandKeys) {
    const s = strandScores[key];
    totalScore += s.totalScore / s.totalWeight;
  }
  const avgScore = Math.round(totalScore / strandKeys.length);

  const letter = scoreToAFLetter(avgScore);
  const colors = AF_COLORS[letter] ?? { color: "#71717a", bg: "rgba(113,113,122,0.15)" };

  return { letter, numericScore: avgScore, ...colors };
}

// ─── Semester / Upcoming helpers ────────────────────────────────────────────

export interface SemesterDivider {
  id: string;
  title: string;
  dueDate: string;
  strands: Strand[];
  typeRaw: string;
}

/** True if the assignment's typeRaw matches a semester entry pattern (e.g. "SEM 1", "SEM 2"). */
export function isSemesterEntry(a: EdsByAssignment): boolean {
  return /\bSEM\b/i.test(a.typeRaw ?? "");
}

/** True if the assignment is upcoming: dueDate > today AND gradeKind === "empty". */
export function isUpcoming(a: EdsByAssignment): boolean {
  if (a.gradeKind !== "empty") return false;
  if (!a.dueDate) return false;
  const due = new Date(a.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due > today;
}

/** Convert an assignment to a SemesterDivider. */
export function toSemesterDivider(a: EdsByAssignment): SemesterDivider {
  return {
    id: a.id,
    title: a.title,
    dueDate: a.dueDate ?? a.gradedDate,
    strands: a.strands,
    typeRaw: a.typeRaw ?? "",
  };
}
