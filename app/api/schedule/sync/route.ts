import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { fetchNotionCalendarEvents } from "@/lib/api/notion";

async function getUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function POST() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let events;
  try {
    events = await fetchNotionCalendarEvents();
  } catch (err) {
    return NextResponse.json(
      { error: `Notion fetch failed: ${err instanceof Error ? err.message : String(err)}` },
      { status: 502 },
    );
  }

  const db = createServiceClient();
  let synced = 0;

  const rows = events.map((e) => ({
    user_id: user.id,
    title: e.title,
    description: e.description,
    start_time: e.startTime,
    end_time: e.endTime,
    all_day: e.allDay,
    source: "notion" as const,
    notion_page_id: e.notionPageId,
    color: e.color,
  }));

  // Upsert in batches of 50
  for (let i = 0; i < rows.length; i += 50) {
    const batch = rows.slice(i, i + 50);
    const { error } = await db
      .from("schedule_events")
      .upsert(batch, { onConflict: "user_id,notion_page_id" });

    if (error) {
      console.error("Schedule upsert error:", error);
      continue;
    }
    synced += batch.length;
  }

  // Remove Notion events that no longer exist in the source
  const notionIds = events.map((e) => e.notionPageId);
  if (notionIds.length > 0) {
    await db
      .from("schedule_events")
      .delete()
      .eq("user_id", user.id)
      .eq("source", "notion")
      .not("notion_page_id", "in", `(${notionIds.join(",")})`);
  }

  return NextResponse.json({
    synced,
    total: events.length,
    syncedAt: new Date().toISOString(),
  });
}
