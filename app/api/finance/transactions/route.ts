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
    .from("transactions")
    .select("id, date, description, category, amount, type, note")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(
    (data ?? []).map((r) => ({
      ...r,
      amount: Number(r.amount),
      note: r.note ?? "",
    }))
  );
}

export async function POST(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const db = createServiceClient();

  const { data, error } = await db
    .from("transactions")
    .insert({
      id: body.id,
      user_id: user.id,
      date: body.date,
      description: body.description,
      category: body.category,
      amount: body.amount,
      type: body.type,
      note: body.note ?? "",
      currency: "JPY",
    })
    .select("id, date, description, category, amount, type, note")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ...data, amount: Number(data.amount), note: data.note ?? "" });
}

export async function PATCH(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const db = createServiceClient();

  const { data, error } = await db
    .from("transactions")
    .update({
      date: body.date,
      description: body.description,
      category: body.category,
      amount: body.amount,
      type: body.type,
      note: body.note ?? "",
    })
    .eq("id", body.id)
    .eq("user_id", user.id)
    .select("id, date, description, category, amount, type, note")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ...data, amount: Number(data.amount), note: data.note ?? "" });
}

export async function DELETE(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await request.json();
  const db = createServiceClient();

  const { error } = await db
    .from("transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
