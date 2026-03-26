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

const FIELDS = [
  "id",
  "school.name",
  "school.city",
  "school.state",
  "school.school_url",
  "school.ownership",
  "school.locale",
  // Admissions
  "latest.admissions.admission_rate.overall",
  "latest.admissions.sat_scores.25th_percentile.critical_reading",
  "latest.admissions.sat_scores.75th_percentile.critical_reading",
  "latest.admissions.sat_scores.25th_percentile.math",
  "latest.admissions.sat_scores.75th_percentile.math",
  "latest.admissions.act_scores.25th_percentile.cumulative",
  "latest.admissions.act_scores.75th_percentile.cumulative",
  "latest.admissions.test_requirements",
  // Cost
  "latest.cost.tuition.in_state",
  "latest.cost.tuition.out_of_state",
  "latest.cost.avg_net_price.overall",
  "latest.aid.pell_grant_rate",
  "latest.aid.median_debt.completers.overall",
  // Student body
  "latest.student.size",
  "latest.completion.rate_suppressed.four_year",
  "latest.student.demographics.race_ethnicity.white",
  "latest.student.demographics.race_ethnicity.black",
  "latest.student.demographics.race_ethnicity.hispanic",
  "latest.student.demographics.race_ethnicity.asian",
  "latest.student.demographics.race_ethnicity.aian",
  "latest.student.demographics.race_ethnicity.nhpi",
  "latest.student.demographics.race_ethnicity.two_or_more",
  "latest.student.demographics.race_ethnicity.non_resident_alien",
  "latest.student.demographics.race_ethnicity.unknown",
  // Outcomes
  "latest.earnings.10_yrs_after_entry.median",
].join(",");

export async function GET(request: NextRequest) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const scorecardId = request.nextUrl.searchParams.get("id");
  if (!scorecardId) {
    return NextResponse.json({ error: "Missing id parameter" }, { status: 400 });
  }

  const apiKey = process.env.COLLEGE_SCORECARD_API_KEY ?? "DEMO_KEY";

  const params = new URLSearchParams({
    "api_key": apiKey,
    "id": scorecardId,
    "fields": FIELDS,
  });

  try {
    const res = await fetch(`${SCORECARD_URL}?${params.toString()}`);
    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `Scorecard API error: ${res.status}`, detail: text }, { status: 502 });
    }

    const json = await res.json();
    const r = json.results?.[0];
    if (!r) {
      return NextResponse.json({ error: "School not found" }, { status: 404 });
    }

    const g = (key: string) => r[key] ?? null;

    return NextResponse.json({
      school: {
        id: g("id"),
        name: g("school.name"),
        city: g("school.city"),
        state: g("school.state"),
        website: g("school.school_url"),
        ownership: g("school.ownership"),
        locale: g("school.locale"),
      },
      scorecard_data: {
        admissions: {
          acceptance_rate: g("latest.admissions.admission_rate.overall"),
          sat_reading_25: g("latest.admissions.sat_scores.25th_percentile.critical_reading"),
          sat_reading_75: g("latest.admissions.sat_scores.75th_percentile.critical_reading"),
          sat_math_25: g("latest.admissions.sat_scores.25th_percentile.math"),
          sat_math_75: g("latest.admissions.sat_scores.75th_percentile.math"),
          act_25: g("latest.admissions.act_scores.25th_percentile.cumulative"),
          act_75: g("latest.admissions.act_scores.75th_percentile.cumulative"),
          test_requirements: g("latest.admissions.test_requirements"),
        },
        cost: {
          tuition_in_state: g("latest.cost.tuition.in_state"),
          tuition_out_state: g("latest.cost.tuition.out_of_state"),
          avg_net_price: g("latest.cost.avg_net_price.overall"),
          pell_grant_rate: g("latest.aid.pell_grant_rate"),
          median_debt: g("latest.aid.median_debt.completers.overall"),
        },
        student_body: {
          enrollment: g("latest.student.size"),
          completion_rate_4yr: g("latest.completion.rate_suppressed.four_year"),
          demographics: {
            white: g("latest.student.demographics.race_ethnicity.white"),
            black: g("latest.student.demographics.race_ethnicity.black"),
            hispanic: g("latest.student.demographics.race_ethnicity.hispanic"),
            asian: g("latest.student.demographics.race_ethnicity.asian"),
            aian: g("latest.student.demographics.race_ethnicity.aian"),
            nhpi: g("latest.student.demographics.race_ethnicity.nhpi"),
            two_or_more: g("latest.student.demographics.race_ethnicity.two_or_more"),
            nonresident: g("latest.student.demographics.race_ethnicity.non_resident_alien"),
            unknown: g("latest.student.demographics.race_ethnicity.unknown"),
          },
        },
        outcomes: {
          median_earnings_10yr: g("latest.earnings.10_yrs_after_entry.median"),
          median_debt: g("latest.aid.median_debt.completers.overall"),
        },
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch scorecard data" },
      { status: 500 }
    );
  }
}
