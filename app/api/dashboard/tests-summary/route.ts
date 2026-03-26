import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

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

  const [typesRes, scoresRes, goalsRes] = await Promise.all([
    db.from("test_types").select("id, name").eq("user_id", user.id),
    db.from("test_scores").select("id, test_type_id, score, max_score, date").eq("user_id", user.id).order("date", { ascending: false }),
    db.from("test_goals").select("id, test_type_id, target_score, target_date").eq("user_id", user.id),
  ]);

  const types = typesRes.data ?? [];
  const scores = (scoresRes.data ?? []).map((r) => ({ ...r, score: Number(r.score), max_score: Number(r.max_score) }));
  const goals = (goalsRes.data ?? []).map((r) => ({ ...r, target_score: Number(r.target_score) }));

  const typeNameMap = Object.fromEntries(types.map((t) => [t.id, t.name]));

  // Find the next goal (closest target_date in the future)
  const now = new Date();
  let nextGoal: {
    testName: string;
    targetScore: number;
    bestScore: number | null;
    targetDate: string;
    daysRemaining: number;
  } | null = null;

  for (const g of goals) {
    if (!g.target_date) continue;
    const target = new Date(g.target_date);
    const days = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (days < 0) continue;
    if (!nextGoal || days < nextGoal.daysRemaining) {
      const typeScores = scores.filter((s) => s.test_type_id === g.test_type_id);
      const best = typeScores.length > 0 ? Math.max(...typeScores.map((s) => s.score)) : null;
      nextGoal = {
        testName: typeNameMap[g.test_type_id] ?? "Unknown",
        targetScore: g.target_score,
        bestScore: best,
        targetDate: g.target_date,
        daysRemaining: days,
      };
    }
  }

  // Most recent score
  let recentScore: {
    testName: string;
    score: number;
    maxScore: number;
    date: string;
  } | null = null;

  if (scores.length > 0) {
    const latest = scores[0]; // already sorted desc
    recentScore = {
      testName: typeNameMap[latest.test_type_id] ?? "Unknown",
      score: latest.score,
      maxScore: latest.max_score,
      date: latest.date,
    };
  }

  return NextResponse.json({ nextGoal, recentScore });
}
