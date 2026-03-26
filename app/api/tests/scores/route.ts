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

export async function GET(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceClient();
  let query = db
    .from("test_scores")
    .select("id, test_type_id, subject_area, score, max_score, date, notes, source")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  const testTypeId = request.nextUrl.searchParams.get("test_type_id");
  if (testTypeId) {
    query = query.eq("test_type_id", testTypeId);
  }

  const { data, error } = await query;

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(
    (data ?? []).map((r) => ({
      ...r,
      score: Number(r.score),
      max_score: Number(r.max_score),
      notes: r.notes ?? "",
    }))
  );
}

export async function POST(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const db = createServiceClient();

  const { data, error } = await db
    .from("test_scores")
    .insert({
      user_id: user.id,
      test_type_id: body.test_type_id,
      subject_area: body.subject_area || null,
      score: body.score,
      max_score: body.max_score,
      date: body.date,
      notes: body.notes ?? "",
      source: "manual",
    })
    .select("id, test_type_id, subject_area, score, max_score, date, notes, source")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    ...data,
    score: Number(data.score),
    max_score: Number(data.max_score),
    notes: data.notes ?? "",
  });
}

export async function DELETE(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await request.json();
  const db = createServiceClient();

  const { error } = await db
    .from("test_scores")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
