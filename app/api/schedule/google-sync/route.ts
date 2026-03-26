import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getAuthenticatedClient, type GoogleCalendarAccount } from "@/lib/google/tokens";
import { listAllEvents } from "@/lib/google/calendar";

async function getUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function POST() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceClient();

  // Get all connected Google accounts for this user
  const { data: accounts } = await db
    .from("google_calendar_accounts")
    .select("*")
    .eq("user_id", user.id);

  if (!accounts || accounts.length === 0) {
    return NextResponse.json({ error: "No Google Calendar accounts connected" }, { status: 400 });
  }

  // Sync window: 30 days back, 90 days forward
  const now = new Date();
  const timeMin = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const timeMax = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString();

  let synced = 0;
  const errors: string[] = [];

  for (const account of accounts as GoogleCalendarAccount[]) {
    try {
      const auth = await getAuthenticatedClient(account);
      const events = await listAllEvents(auth, timeMin, timeMax);

      const rows = events.map((e) => ({
        user_id: user.id,
        title: e.title,
        description: e.description,
        start_time: e.startTime,
        end_time: e.endTime,
        all_day: e.allDay,
        source: "google" as const,
        google_event_id: e.googleEventId,
        google_calendar_id: e.calendarId,
        color: e.color,
      }));

      // Upsert in batches of 50
      for (let i = 0; i < rows.length; i += 50) {
        const batch = rows.slice(i, i + 50);
        const { error } = await db
          .from("schedule_events")
          .upsert(batch, { onConflict: "user_id,google_event_id" });

        if (error) {
          console.error("Google sync upsert error:", error);
          continue;
        }
        synced += batch.length;
      }

      // Update last_synced_at
      await db
        .from("google_calendar_accounts")
        .update({ last_synced_at: new Date().toISOString() })
        .eq("id", account.id);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`Google sync failed for ${account.google_email}:`, msg);
      errors.push(`${account.google_email}: ${msg}`);
    }
  }

  return NextResponse.json({
    synced,
    accounts: accounts.length,
    errors: errors.length > 0 ? errors : undefined,
    syncedAt: new Date().toISOString(),
  });
}

/** GET: check which accounts are connected */
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = createServiceClient();
  const { data } = await db
    .from("google_calendar_accounts")
    .select("id, google_email, connected_at, last_synced_at")
    .eq("user_id", user.id);

  return NextResponse.json(data ?? []);
}

/** DELETE: disconnect a Google account */
export async function DELETE(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await request.json();
  const db = createServiceClient();

  // Remove the account
  await db.from("google_calendar_accounts").delete().eq("id", id).eq("user_id", user.id);

  // Remove synced events from this account
  await db.from("schedule_events").delete().eq("user_id", user.id).eq("source", "google");

  return NextResponse.json({ success: true });
}
