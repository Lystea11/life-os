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
    .from("colleges")
    .select("id, name, country, website, status, metadata, scorecard_id, city, state, ownership, locale, scorecard_data")
    .eq("user_id", user.id)
    .order("name", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data ?? []);
}

export async function POST(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const db = createServiceClient();

  const row: Record<string, unknown> = {
    user_id: user.id,
    name: body.name,
    country: body.country ?? null,
    website: body.website ?? null,
    status: body.status ?? "researching",
    metadata: body.metadata ?? null,
  };
  if (body.scorecard_id !== undefined) row.scorecard_id = body.scorecard_id;
  if (body.city !== undefined) row.city = body.city;
  if (body.state !== undefined) row.state = body.state;
  if (body.ownership !== undefined) row.ownership = body.ownership;
  if (body.locale !== undefined) row.locale = body.locale;
  if (body.scorecard_data !== undefined) row.scorecard_data = body.scorecard_data;

  const { data, error } = await db
    .from("colleges")
    .insert(row)
    .select("id, name, country, website, status, metadata, scorecard_id, city, state, ownership, locale, scorecard_data")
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
  if (body.name !== undefined) update.name = body.name;
  if (body.country !== undefined) update.country = body.country;
  if (body.website !== undefined) update.website = body.website;
  if (body.status !== undefined) update.status = body.status;
  if (body.metadata !== undefined) update.metadata = body.metadata;
  if (body.scorecard_id !== undefined) update.scorecard_id = body.scorecard_id;
  if (body.city !== undefined) update.city = body.city;
  if (body.state !== undefined) update.state = body.state;
  if (body.ownership !== undefined) update.ownership = body.ownership;
  if (body.locale !== undefined) update.locale = body.locale;
  if (body.scorecard_data !== undefined) update.scorecard_data = body.scorecard_data;

  const { data, error } = await db
    .from("colleges")
    .update(update)
    .eq("id", body.id)
    .eq("user_id", user.id)
    .select("id, name, country, website, status, metadata, scorecard_id, city, state, ownership, locale, scorecard_data")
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
    .from("colleges")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
