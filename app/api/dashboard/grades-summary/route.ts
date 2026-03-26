import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { CLASS_IDS, CLASS_DISPLAY_NAMES, GRADED_LETTER_CODES, normalizeLetterCode, scoreToAFLetter, type ClassId } from "@/types/grades";

async function getUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceClient();
  const { data } = await db
    .from("grade_entries")
    .select("class_id, score, max_score, date, metadata")
    .eq("user_id", user.id)
    .eq("source", "edsby")
    .not("edsby_id", "is", null);

  const rows = (data ?? []).map((r) => ({
    ...r,
    score: Number(r.score),
    max_score: Number(r.max_score),
  }));

  // Compute last synced globally
  let lastSynced: string | null = null;
  for (const r of rows) {
    if (!lastSynced || r.date > lastSynced) lastSynced = r.date;
  }

  const classes = CLASS_IDS.map((classId) => {
    const entries = rows.filter((r) => r.class_id === classId);

    // Only count major assignments for grade calculation
    const majors = entries.filter((e) => {
      const meta = e.metadata as {
        assignmentType?: string;
        strands?: { letterCode: string }[];
      };
      if (meta?.assignmentType) return meta.assignmentType === "major";
      // Legacy: check if strands have yes/no codes (formative)
      const strands = meta?.strands ?? [];
      const hasFormative = strands.some((s) => {
        const lc = s.letterCode.toLowerCase();
        return lc === "y" || lc === "n" || lc === "yes" || lc === "no";
      });
      return !hasFormative;
    });

    // Collect strand scores from majors, compute average
    let totalScore = 0;
    let strandCount = 0;
    for (const e of majors) {
      const strands = (e.metadata as { strands?: { letterCode: string; score: number }[] })?.strands ?? [];
      for (const s of strands) {
        const code = normalizeLetterCode(s.letterCode);
        if (GRADED_LETTER_CODES.has(code)) {
          totalScore += s.score;
          strandCount++;
        }
      }
    }

    const avgScore = strandCount > 0 ? Math.round(totalScore / strandCount) : null;
    const afLetter = avgScore != null ? scoreToAFLetter(avgScore) : null;

    // A-F health mapping
    const goodLetters = new Set(["A+", "A", "A-", "B+"]);
    const warningLetters = new Set(["B", "B-", "C+"]);
    // C, C-, D, F → poor

    const health: "good" | "warning" | "poor" =
      !afLetter ? "poor"
        : goodLetters.has(afLetter) ? "good"
          : warningLetters.has(afLetter) ? "warning"
            : "poor";

    return {
      classId,
      displayName: CLASS_DISPLAY_NAMES[classId as ClassId],
      letterGrade: afLetter,
      health,
      lastSynced,
    };
  });

  return NextResponse.json({ classes });
}
