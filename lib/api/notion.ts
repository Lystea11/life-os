const NOTION_API_KEY = process.env.NOTION_API_KEY!;
const DATABASE_ID = process.env.NOTION_CALENDAR_DATABASE_ID!;
const NOTION_VERSION = "2022-06-28";

export interface NotionCalendarEvent {
  notionPageId: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string | null;
}

/**
 * Parse a single Notion page into a calendar event.
 */
function parseEvent(page: Record<string, unknown>): NotionCalendarEvent | null {
  const props = page.properties as Record<string, Record<string, unknown>>;

  // Find the title property dynamically
  const titleProp = Object.values(props).find((p) => p.type === "title") as
    | { title: { plain_text: string }[] }
    | undefined;
  const title = titleProp?.title?.map((t) => t.plain_text).join("") || "Untitled";

  // Find the first date property dynamically
  const dateProp = Object.values(props).find((p) => p.type === "date") as
    | { date: { start: string; end: string | null } | null }
    | undefined;
  if (!dateProp?.date?.start) return null;

  const { start, end } = dateProp.date;
  const allDay = !start.includes("T");

  let startTime: string;
  let endTime: string;

  if (allDay) {
    startTime = `${start}T00:00:00Z`;
    endTime = end ? `${end}T23:59:59Z` : `${start}T23:59:59Z`;
  } else {
    startTime = start;
    endTime = end || start;
  }

  // Description (rich_text) — look for any rich_text property
  const descProp = Object.values(props).find((p) => p.type === "rich_text") as
    | { rich_text: { plain_text: string }[] }
    | undefined;
  const description = descProp?.rich_text?.map((t) => t.plain_text).join("") || null;

  // Color (select) — look for a select property named "Color" or "Tag"
  const colorProp = (props["Color"] ?? props["Tag"]) as
    | { select: { name: string } | null }
    | undefined;
  const color = colorProp?.select?.name || null;

  return {
    notionPageId: page.id as string,
    title,
    description,
    startTime,
    endTime,
    allDay,
    color,
  };
}

/**
 * Query Notion database via REST API (avoids SDK version issues).
 */
async function queryDatabase(startCursor?: string): Promise<{
  results: Record<string, unknown>[];
  has_more: boolean;
  next_cursor: string | null;
}> {
  const body: Record<string, unknown> = { page_size: 100 };
  if (startCursor) body.start_cursor = startCursor;

  const res = await fetch(`https://api.notion.com/v1/databases/${DATABASE_ID}/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${NOTION_API_KEY}`,
      "Notion-Version": NOTION_VERSION,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Notion API error: ${res.status} ${text}`);
  }

  return res.json();
}

/**
 * Fetch all calendar events from Notion database.
 */
export async function fetchNotionCalendarEvents(): Promise<NotionCalendarEvent[]> {
  const events: NotionCalendarEvent[] = [];
  let cursor: string | undefined = undefined;

  do {
    const response = await queryDatabase(cursor);

    for (const page of response.results) {
      if ((page as Record<string, unknown>).archived) continue;
      const event = parseEvent(page as Record<string, unknown>);
      if (event) events.push(event);
    }

    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
  } while (cursor);

  events.sort((a, b) => a.startTime.localeCompare(b.startTime));

  return events;
}
