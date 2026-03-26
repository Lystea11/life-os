import { NextRequest, NextResponse } from "next/server";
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
  const { data, error } = await db
    .from("financial_goals")
    .select("category, budget")
    .eq("user_id", user.id)
    .order("category");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(
    (data ?? []).map((r) => ({ category: r.category, budget: Number(r.budget) }))
  );
}

export async function PUT(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const goals: { category: string; budget: number }[] = await request.json();
  const db = createServiceClient();

  // Delete existing goals for this user, then insert new ones
  await db.from("financial_goals").delete().eq("user_id", user.id);

  if (goals.length > 0) {
    const rows = goals.map((g) => ({
      user_id: user.id,
      category: g.category,
      budget: g.budget,
    }));

    const { error } = await db.from("financial_goals").insert(rows);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(goals);
}
