import { google, calendar_v3 } from "googleapis";
import type { OAuth2Client } from "google-auth-library";

export interface GoogleCalendarEvent {
  googleEventId: string;
  calendarId: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string | null;
}

/**
 * Fetch events from a single calendar, paginating through all results.
 */
async function fetchCalendarEvents(
  cal: calendar_v3.Resource$Events,
  calendarId: string,
  calColor: string | null,
  timeMin: string,
  timeMax: string,
): Promise<GoogleCalendarEvent[]> {
  const events: GoogleCalendarEvent[] = [];
  let pageToken: string | undefined = undefined;
  let hasMore = true;

  while (hasMore) {
    const response: { data: calendar_v3.Schema$Events } = await cal.list({
      calendarId,
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: "startTime",
      maxResults: 250,
      pageToken,
    });

    for (const item of response.data.items ?? []) {
      const parsed = parseEvent(item, calendarId, calColor);
      if (parsed) events.push(parsed);
    }

    pageToken = response.data.nextPageToken ?? undefined;
    hasMore = !!pageToken;
  }

  return events;
}

/**
 * List events from ALL calendars the user has access to within a date range.
 */
export async function listAllEvents(
  auth: OAuth2Client,
  timeMin: string,
  timeMax: string,
): Promise<GoogleCalendarEvent[]> {
  const calendar = google.calendar({ version: "v3", auth });

  // Discover all calendars
  const calRes = await calendar.calendarList.list({ showHidden: false, showDeleted: false });
  const calendars = calRes.data.items ?? [];

  // Fetch events from each calendar in parallel
  const results = await Promise.allSettled(
    calendars.map((cal) =>
      fetchCalendarEvents(
        calendar.events,
        cal.id!,
        cal.backgroundColor ?? null,
        timeMin,
        timeMax,
      ),
    ),
  );

  const allEvents: GoogleCalendarEvent[] = [];
  for (const r of results) {
    if (r.status === "fulfilled") allEvents.push(...r.value);
  }

  allEvents.sort((a, b) => a.startTime.localeCompare(b.startTime));
  return allEvents;
}

function parseEvent(
  item: calendar_v3.Schema$Event,
  calendarId: string,
  calColor: string | null,
): GoogleCalendarEvent | null {
  if (item.status === "cancelled") return null;

  const allDay = !!item.start?.date;

  let startTime: string;
  let endTime: string;

  if (allDay) {
    startTime = `${item.start!.date}T00:00:00Z`;
    endTime = item.end?.date
      ? `${item.end.date}T23:59:59Z`
      : `${item.start!.date}T23:59:59Z`;
  } else {
    if (!item.start?.dateTime) return null;
    startTime = item.start.dateTime;
    endTime = item.end?.dateTime ?? item.start.dateTime;
  }

  return {
    googleEventId: item.id!,
    calendarId,
    title: item.summary ?? "No Title",
    description: item.description ?? null,
    startTime,
    endTime,
    allDay,
    color: calColor,
  };
}
