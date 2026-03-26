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
    .from("application_portals")
    .select("id, name, slug")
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

  // Support bulk insert (array) for seeding defaults
  const rows = Array.isArray(body)
    ? body.map((p: { name: string; slug: string }) => ({
        user_id: user.id,
        name: p.name,
        slug: p.slug,
      }))
    : [{
        user_id: user.id,
        name: body.name,
        slug: body.slug,
      }];

  const { data, error } = await db
    .from("application_portals")
    .insert(rows)
    .select("id, name, slug");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(Array.isArray(body) ? data : data?.[0]);
}

export async function DELETE(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await request.json();
  const db = createServiceClient();

  const { error } = await db
    .from("application_portals")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
