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

  const [collegesRes, deadlinesRes, essaysRes] = await Promise.all([
    db.from("colleges").select("id, name, status, metadata").eq("user_id", user.id),
    db.from("college_deadlines").select("id, college_id, type, deadline_date").eq("user_id", user.id).order("deadline_date", { ascending: true }),
    db.from("college_essays").select("id, status").eq("user_id", user.id),
  ]);

  const colleges = collegesRes.data ?? [];
  const deadlines = deadlinesRes.data ?? [];
  const essays = essaysRes.data ?? [];

  // Status counts by admission tier
  const statusCounts: Record<string, number> = {};
  for (const c of colleges) {
    const tier = (c.metadata as { admissionTier?: string })?.admissionTier ?? "Unknown";
    statusCounts[tier] = (statusCounts[tier] || 0) + 1;
  }

  // Next upcoming deadline
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const collegeNameMap = Object.fromEntries(colleges.map((c) => [c.id, c.name]));
  let nextDeadline: {
    collegeName: string;
    type: string;
    date: string;
    daysRemaining: number;
  } | null = null;

  for (const d of deadlines) {
    const target = new Date(d.deadline_date);
    const days = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (days >= 0) {
      nextDeadline = {
        collegeName: collegeNameMap[d.college_id] ?? "Unknown",
        type: d.type,
        date: d.deadline_date,
        daysRemaining: days,
      };
      break; // Already sorted ascending
    }
  }

  // Essay progress
  const essayDone = essays.filter((e) => e.status === "done").length;

  return NextResponse.json({
    statusCounts,
    nextDeadline,
    totalColleges: colleges.length,
    essayProgress: { done: essayDone, total: essays.length },
  });
}
