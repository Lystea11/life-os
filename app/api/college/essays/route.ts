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
    .from("college_essays")
    .select("id, college_id, portal_id, essay_type, prompt, word_limit, status, content")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data ?? []);
}

export async function POST(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const db = createServiceClient();

  const { data, error } = await db
    .from("college_essays")
    .insert({
      user_id: user.id,
      college_id: body.college_id ?? null,
      portal_id: body.portal_id ?? null,
      essay_type: body.essay_type ?? "supplemental",
      prompt: body.prompt ?? null,
      word_limit: body.word_limit ?? null,
      status: body.status ?? "not_started",
      content: body.content ?? null,
    })
    .select("id, college_id, portal_id, essay_type, prompt, word_limit, status, content")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data);
}

export async function PATCH(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const db = createServiceClient();

  const update: Record<string, unknown> = {};
  if (body.prompt !== undefined) update.prompt = body.prompt;
  if (body.word_limit !== undefined) update.word_limit = body.word_limit;
  if (body.status !== undefined) update.status = body.status;
  if (body.content !== undefined) update.content = body.content;
  if (body.portal_id !== undefined) update.portal_id = body.portal_id;
  if (body.essay_type !== undefined) update.essay_type = body.essay_type;

  const { data, error } = await db
    .from("college_essays")
    .update(update)
    .eq("id", body.id)
    .eq("user_id", user.id)
    .select("id, college_id, portal_id, essay_type, prompt, word_limit, status, content")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await request.json();
  const db = createServiceClient();

  const { error } = await db
    .from("college_essays")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
