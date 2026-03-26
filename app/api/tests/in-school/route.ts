import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import type { InSchoolEntry } from "@/types/tests";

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
  const entries: InSchoolEntry[] = [];

  // Source 1: grade_entries with weight > 0.3 (high-weight = tests)
  const { data: gradeData } = await db
    .from("grade_entries")
    .select("id, class_id, title, score, max_score, date, source, weight")
    .eq("user_id", user.id)
    .gt("weight", 0.3);

  if (gradeData) {
    for (const g of gradeData) {
      const score = Number(g.score);
      const maxScore = Number(g.max_score);
      entries.push({
        id: g.id,
        subject: g.class_id ?? "Unknown",
        title: g.title,
        score,
        max_score: maxScore,
        date: g.date,
        source: g.source as "manual" | "edsby",
        percentage: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
      });
    }
  }

  // Source 2: test_scores where the linked test_type has category = "inschool"
  const { data: inSchoolTypes } = await db
    .from("test_types")
    .select("id, name")
    .eq("user_id", user.id)
    .eq("category", "inschool");

  if (inSchoolTypes && inSchoolTypes.length > 0) {
    const typeIds = inSchoolTypes.map((t) => t.id);
    const typeNameMap = Object.fromEntries(inSchoolTypes.map((t) => [t.id, t.name]));

    const { data: scoreData } = await db
      .from("test_scores")
      .select("id, test_type_id, subject_area, score, max_score, date, source")
      .eq("user_id", user.id)
      .in("test_type_id", typeIds);

    if (scoreData) {
      for (const s of scoreData) {
        const score = Number(s.score);
        const maxScore = Number(s.max_score);
        entries.push({
          id: s.id,
          subject: typeNameMap[s.test_type_id] ?? "Unknown",
          title: s.subject_area ?? "Test",
          score,
          max_score: maxScore,
          date: s.date,
          source: s.source as "manual" | "edsby",
          percentage: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
        });
      }
    }
  }

  // Sort by date descending
  entries.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));

  return NextResponse.json(entries);
}
