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
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const dayOfWeek = now.getDay(); // 0=Sunday

  // Today's events
  const { data: eventsData } = await db
    .from("schedule_events")
    .select("title, start_time, end_time, all_day, color, source")
    .eq("user_id", user.id)
    .gte("start_time", `${today}T00:00:00`)
    .lte("start_time", `${today}T23:59:59`)
    .order("start_time", { ascending: true });

  const events = (eventsData ?? []).map((e) => ({
    title: e.title,
    startTime: e.start_time,
    endTime: e.end_time,
    allDay: e.all_day,
    color: e.color,
    source: e.source as "notion" | "manual" | "google",
  }));

  // Today's recurring classes
  const { data: classesData } = await db
    .from("recurring_classes")
    .select("subject_id, start_time, end_time, room")
    .eq("user_id", user.id)
    .eq("day_of_week", dayOfWeek);

  let recurringClasses: { subjectName: string; startTime: string; endTime: string; room: string | null }[] = [];

  if (classesData && classesData.length > 0) {
    const subjectIds = classesData.map((c) => c.subject_id);
    const { data: subjectsData } = await db
      .from("subjects")
      .select("id, name")
      .in("id", subjectIds);

    const subjectNameMap = Object.fromEntries((subjectsData ?? []).map((s) => [s.id, s.name]));

    recurringClasses = classesData
      .map((c) => ({
        subjectName: subjectNameMap[c.subject_id] ?? "Unknown",
        startTime: c.start_time,
        endTime: c.end_time,
        room: c.room,
      }))
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  // If nothing today, fetch next 7 days for an upcoming overview
  let upcoming: { title: string; startTime: string; endTime: string; allDay: boolean; color: string | null; source: string }[] = [];

  if (events.length === 0 && recurringClasses.length === 0) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const weekOut = new Date(tomorrow);
    weekOut.setDate(weekOut.getDate() + 7);

    const { data: upcomingData } = await db
      .from("schedule_events")
      .select("title, start_time, end_time, all_day, color, source")
      .eq("user_id", user.id)
      .gte("start_time", tomorrow.toISOString())
      .lt("start_time", weekOut.toISOString())
      .order("start_time", { ascending: true })
      .limit(15);

    upcoming = (upcomingData ?? []).map((e) => ({
      title: e.title,
      startTime: e.start_time,
      endTime: e.end_time,
      allDay: e.all_day,
      color: e.color,
      source: e.source as string,
    }));
  }

  return NextResponse.json({ events, recurringClasses, upcoming });
}
