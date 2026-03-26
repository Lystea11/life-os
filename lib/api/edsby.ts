import {
  CLASS_IDS,
  GRADED_LETTER_CODES,
  type AssignmentType,
  type GradeKind,
  type EdsByAssignment,
  type EdsbyLearningStandard,
  type EdsbyRawGrade,
  type EdsbyRawTerm,
  type EdsbyRawResponse,
  type Strand,
} from "@/types/grades";

const BASE_URL = process.env.EDSBY_BASE_URL!;
const API_KEY = process.env.EDSBY_API_KEY!;

/* ─── Helpers ──────────────────────────────────────────────────────────── */

/**
 * Resolve strand label using the learningstandards dictionary.
 * Falls back to parsing "5800:Process" → "Process".
 */
function resolveStrandLabel(
  key: string,
  learningStandards: Map<string, EdsbyLearningStandard>,
): string {
  const standard = learningStandards.get(key);
  if (standard?.title) return standard.title;
  const idx = key.indexOf(":");
  return idx >= 0 ? key.slice(idx + 1) : key;
}

/**
 * Determine the dominant letter code across strands (only graded codes).
 */
function dominantLetterCode(strands: Strand[]): string | undefined {
  const graded = strands.filter((s) => GRADED_LETTER_CODES.has(s.letterCode));
  if (!graded.length) return undefined;
  if (graded.length === 1) return graded[0].letterCode;

  const counts: Record<string, number> = {};
  for (const s of graded) {
    counts[s.letterCode] = (counts[s.letterCode] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

/**
 * Resolve assignment type using term.type and scheme.
 *
 * NOTE: `summative` does NOT mean "major" — it means "counts toward
 * the platform's computed average."  The `type` field is the actual
 * assignment classification ("MAJOR", "MINOR", "3", "9", etc.).
 */
function resolveAssignmentType(term: EdsbyRawTerm | undefined, strands: Strand[]): AssignmentType {
  if (!term) return "major";

  // Rule 1: gs_yesno scheme is always formative
  if (term.scheme === "gs_yesno") return "formative";

  // Rule 2: type field is the primary classifier
  if (term.type) {
    const t = term.type.toLowerCase().trim();
    if (t === "major") return "major";
    if (t === "minor") return "minor";
    if (t === "3" || t === "evidence of learning") return "formative";
  }

  // Rule 3: Check strand letter codes for yes/no → formative
  const hasYesNoStrands = strands.some((s) => {
    const lc = s.letterCode.toLowerCase();
    return lc === "y" || lc === "n" || lc === "yes" || lc === "no";
  });
  if (hasYesNoStrands) return "formative";

  // Rule 4: Fall back to summative for ambiguous type values (e.g. "9", "15", "SEM 1")
  if (term.summative === "1") return "major";
  if (term.summative === "0") return "minor";

  return "major";
}

/**
 * Determine the grade kind based on the term scheme and grade shape.
 * - "standards": standards-based rubric (g is per-strand object)
 * - "yesno": yes/no formative (scheme is gs_yesno, or cols has "0")
 * - "status_only": sparse grade with only an r/status field
 * - "empty": no grade data at all
 */
function resolveGradeKind(
  grade: EdsbyRawGrade | undefined,
  term: EdsbyRawTerm | undefined,
): GradeKind {
  if (!grade || (grade.g === undefined && !grade.cols && grade.r === undefined)) {
    return "empty";
  }

  // Status-only: has r but no g
  if (grade.r !== undefined && grade.g === undefined) {
    return "status_only";
  }

  // Scheme-based detection first
  if (term?.scheme === "gs_yesno") return "yesno";

  // Shape-based detection
  if (typeof grade.g === "object" && grade.g !== null) return "standards";
  if (grade.cols && "0" in grade.cols) return "yesno";

  // Flat numeric g with standard cols → standards
  if (typeof grade.g === "number" && grade.cols && Object.keys(grade.cols).length > 0) {
    return "standards";
  }

  return "standards";
}

/**
 * Extract a safe weighting map from a term, handling boolean false.
 */
function extractWeighting(term: EdsbyRawTerm | undefined): Record<string, number> {
  if (!term?.weighting) return {};
  if (typeof term.weighting !== "object") return {};
  return term.weighting as Record<string, number>;
}

/**
 * Build strands from a grade entry joined with its term definition.
 * Uses learningstandards dictionary for full strand labels.
 * Handles all three grade variants.
 */
function buildStrands(
  grade: EdsbyRawGrade,
  term: EdsbyRawTerm | undefined,
  learningStandards: Map<string, EdsbyLearningStandard>,
): Strand[] {
  const cols = grade.cols ?? {};
  const g = grade.g;
  const weighting = extractWeighting(term);

  // Variant C: status-only — no cols, no g, just r
  if (g === undefined && Object.keys(cols).length === 0) {
    return [];
  }

  // Variant A: g is per-strand object → standards-based grading
  if (typeof g === "object" && g !== null) {
    return Object.keys(g).map((key) => ({
      key,
      label: resolveStrandLabel(key, learningStandards),
      letterCode: (cols[key] ?? "").toLowerCase(),
      score: g[key] ?? 0,
      maxScore: 1000,
      percentage: (g[key] ?? 0) / 10,
      weight: weighting[key],
    }));
  }

  // Variant B: g is flat number (yes/no or simple grading)
  const colKeys = Object.keys(cols);
  if (colKeys.length > 0) {
    const scoreNum = typeof g === "number" ? g : 0;
    return colKeys.map((key) => ({
      key,
      label: resolveStrandLabel(key, learningStandards),
      letterCode: (cols[key] ?? "").toLowerCase(),
      score: scoreNum,
      maxScore: 1000,
      percentage: scoreNum / 10,
      weight: weighting[key],
    }));
  }

  // Flat score, no cols → single strand
  if (typeof g === "number") {
    return [{
      key: "_overall",
      label: "Overall",
      letterCode: "",
      score: g,
      maxScore: 1000,
      percentage: g / 10,
    }];
  }

  return [];
}

/* ─── Main parser ──────────────────────────────────────────────────────── */

/**
 * Fetch and parse grade data for a single class (MyWorkStudent schema).
 *
 * Data model: grades (keyed by nid) are JOINed with terms (keyed by rid)
 * via the shared `nid` field. Terms provide name, type, due dates, strand
 * definitions. Grades provide scores and letter codes.
 *
 * Additional data sources:
 * - learningstandards: full standard titles
 * - gradeHeader.assessments: task status
 * - terms with nodesubtype==4: unit groupings
 */
export async function fetchClassGrades(classId: string): Promise<EdsByAssignment[]> {
  const url = `${BASE_URL}/data?class=${classId}`;
  console.log(`[edsby:${classId}] fetching: ${url}`);
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${API_KEY}` },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Edsby API error for ${classId}: ${res.status} ${res.statusText}`);
  }

  const raw: EdsbyRawResponse = await res.json();

  // Navigate to the correct data path — handle both wrapped and direct formats
  const slices = raw.data?.slices ?? raw.slices;
  if (!slices?.length) {
    console.warn(`[edsby:${classId}] No slices found. Top-level keys:`, Object.keys(raw));
    return [];
  }

  const sliceData = slices[0].data;
  const loaddata = sliceData?.loaddata;
  if (!loaddata) {
    console.warn(`[edsby:${classId}] No loaddata. Slice data keys:`, Object.keys(sliceData ?? {}));
    return [];
  }

  const grades = loaddata.grades ?? {};
  const terms = loaddata.gradebook?.terms ?? {};

  console.log(`[edsby:${classId}] grades: ${Object.keys(grades).length}, terms: ${Object.keys(terms).length}`);

  // Build learningstandards lookup by fullcode
  const rawStandards = loaddata.gradebook?.learningstandards ?? {};
  const learningStandards = new Map<string, EdsbyLearningStandard>();
  for (const ls of Object.values(rawStandards)) {
    if (ls.fullcode) {
      learningStandards.set(ls.fullcode, ls);
    }
  }

  // Extract root-level data from MyWorkStudent schema
  const assessments = sliceData.gradeHeader?.assessments ?? {};
  const courseTitle = sliceData.courseTitle ?? sliceData.mobileHeader ?? undefined;

  // Build assessment header lookup by nid for task status
  const taskStatusByNid = new Map<number, number>();
  for (const ah of Object.values(assessments)) {
    if (ah.nid != null && ah.taskStatus != null) {
      taskStatusByNid.set(ah.nid, ah.taskStatus);
    }
  }

  // Step 1: Build lookups by nid
  const termsByNid = new Map<number, EdsbyRawTerm>();
  const unitsByNid = new Map<number, EdsbyRawTerm>();

  for (const term of Object.values(terms)) {
    if (term.nid != null) {
      termsByNid.set(term.nid, term);
      if (term.nodesubtype === 4) {
        unitsByNid.set(term.nid, term);
      }
    }
  }

  // Step 2: Iterate assignment terms and JOIN with grades
  // (Iterate terms→grades, not grades→terms, so we also include ungraded assignments)
  const assignments: EdsByAssignment[] = [];

  for (const term of Object.values(terms)) {
    // Filter to real assignments only (nodesubtype 3 or 102)
    if (term.nodesubtype !== 3 && term.nodesubtype !== 102) continue;

    // Skip unnamed assignments
    if (!term.name) continue;

    const nid = term.nid;
    const grade = grades[String(nid)] as EdsbyRawGrade | undefined;

    // Build strands from grade data + learningstandards dictionary
    const strands = grade ? buildStrands(grade, term, learningStandards) : [];

    // Resolve assignment type from type/scheme fields
    const assignmentType = resolveAssignmentType(term, strands);

    // Resolve grade kind from scheme + grade shape
    const gradeKind = resolveGradeKind(grade, term);

    // Resolve unit name via thread → nodesubtype==4 term
    let unitName: string | undefined;
    let unitId: string | undefined;
    if (term.thread) {
      const unit = unitsByNid.get(term.thread);
      if (unit) {
        unitName = unit.name;
        unitId = String(unit.nid);
      }
    }

    // Parse standard codes from comma-separated string
    const standardCodes = term.standards
      ? term.standards.split(",").map((s) => s.trim()).filter(Boolean)
      : undefined;

    // Extract raw weighting map
    const strandWeights = extractWeighting(term);
    const hasWeights = Object.keys(strandWeights).length > 0;

    assignments.push({
      id: String(nid),
      classId,
      title: term.name,
      description: term.description,
      assignmentType,
      gradeKind,
      gradedDate: grade?.a ?? "",
      dueDate: term.duedate || undefined,
      isLate: grade?.la === 1,
      isMissing: grade?.la === 2,
      strands,
      teacherComment: grade?.c || undefined,
      overallLetterCode: dominantLetterCode(strands),
      // MyWorkStudent fields
      typeRaw: term.type,
      summative: term.summative === "1" ? true : term.summative === "0" ? false : undefined,
      scheme: term.scheme,
      unitName,
      unitId,
      taskStatus: taskStatusByNid.get(nid),
      nodesubtype: term.nodesubtype,
      standardCodes,
      courseTitle,
      strandWeights: hasWeights ? strandWeights : undefined,
    });
  }

  console.log(`[edsby:${classId}] parsed ${assignments.length} assignments from ${Object.keys(terms).length} terms, ${Object.keys(grades).length} grade entries`);

  // Sort by graded date descending
  assignments.sort((a, b) => b.gradedDate.localeCompare(a.gradedDate));

  return assignments;
}

/**
 * Fetch grades for all classes with retry on failure.
 * Uses batched parallelism to avoid overwhelming the API.
 */
export async function fetchAllGrades(): Promise<Record<string, EdsByAssignment[]>> {
  const map: Record<string, EdsByAssignment[]> = {};
  const failedIds = new Set<string>();

  // Fetch in batches of 3 to avoid overwhelming Render
  for (let i = 0; i < CLASS_IDS.length; i += 3) {
    const batch = CLASS_IDS.slice(i, i + 3);
    const results = await Promise.allSettled(
      batch.map((id) => fetchClassGrades(id))
    );

    batch.forEach((id, j) => {
      const result = results[j];
      if (result.status === "fulfilled") {
        map[id] = result.value;
      } else {
        console.error(`[edsby:${id}] FAILED:`, result.reason);
        map[id] = [];
        failedIds.add(id);
      }
    });
  }

  // Retry classes that errored (sequentially)
  for (const id of failedIds) {
    try {
      const result = await fetchClassGrades(id);
      map[id] = result;
      console.log(`[edsby:${id}] retry succeeded: ${result.length} assignments`);
    } catch (err) {
      console.error(`[edsby:${id}] retry also failed:`, err);
    }
  }

  return map;
}
