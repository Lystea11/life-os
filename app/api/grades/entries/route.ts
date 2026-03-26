import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = createServiceClient();
  const { data, error } = await db
    .from("grade_entries")
    .select("id, edsby_id, class_id, title, score, max_score, date, source, metadata")
    .eq("user_id", user.id)
    .eq("source", "edsby")
    .not("edsby_id", "is", null)
    .order("date", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(
    (data ?? []).map((r) => ({
      ...r,
      score: Number(r.score),
      max_score: Number(r.max_score),
    }))
  );
}
