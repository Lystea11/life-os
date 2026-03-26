import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function getUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

const SCORECARD_URL = "https://api.data.gov/ed/collegescorecard/v1/schools";

export async function GET(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = request.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ error: "Query must be at least 2 characters" }, { status: 400 });
  }

  const apiKey = process.env.COLLEGE_SCORECARD_API_KEY ?? "DEMO_KEY";

  const params = new URLSearchParams({
    "api_key": apiKey,
    "school.name": q,
    "fields": "id,school.name,school.city,school.state,latest.admissions.admission_rate.overall,latest.student.size,school.ownership",
    "per_page": "15",
  });

  try {
    const res = await fetch(`${SCORECARD_URL}?${params.toString()}`);
    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `Scorecard API error: ${res.status}`, detail: text }, { status: 502 });
    }

    const json = await res.json();
    const results = (json.results ?? []).map((r: Record<string, unknown>) => ({
      id: r["id"],
      name: r["school.name"],
      city: r["school.city"],
      state: r["school.state"],
      acceptance_rate: r["latest.admissions.admission_rate.overall"] ?? null,
      size: r["latest.student.size"] ?? null,
      ownership: r["school.ownership"] ?? 0,
    }));

    return NextResponse.json(results);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to search" },
      { status: 500 }
    );
  }
}
