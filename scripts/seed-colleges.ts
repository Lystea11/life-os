/**
 * One-time seed script for college data.
 * Run: npx tsx scripts/seed-colleges.ts
 *
 * Requires .env.local with:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *   SEED_USER_ID  (the user_id to seed for)
 */

import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const userId = process.env.SEED_USER_ID!;

if (!supabaseUrl || !serviceKey || !userId) {
  console.error("Missing env vars: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SEED_USER_ID");
  process.exit(1);
}

const db = createClient(supabaseUrl, serviceKey);

// ── College Data ─────────────────────────────────────────────────────────────

interface CollegeSeed {
  name: string;
  country: string;
  status: string;
  metadata: Record<string, unknown>;
  deadlines: { type: string; deadline_date: string; notes?: string }[];
}

const colleges: CollegeSeed[] = [
  {
    name: "University of Texas at Dallas",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Safety",
      acceptanceRate: "65%",
      applicationPortal: "Common",
      earlyOption: "EA",
      annualTuition: "~$40,144",
      applicationFee: "$75",
      superscores: true,
      hasInterview: false,
      hasSupplements: false,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://www.utdallas.edu/enroll/",
      benefits: "Affordable out-of-state tuition for publics; strong STEM programs; proximity to Dallas tech hub",
      downfalls: "Competitive admissions; large commuter feel",
      majorDevelopmentScore: 8,
      targetMajor: "Bachelor of Science in Cybersecurity and Risk Management",
      majorReasoning: "Much higher paying jobs compared to Computer Information Systems and Technology. Job paths include Cybersecurity Analyst, Information Security Officer, Risk Management Consultant.",
    },
    deadlines: [
      { type: "ea", deadline_date: "2025-11-01" },
      { type: "rd", deadline_date: "2026-05-01" },
    ],
  },
  {
    name: "Indiana University Bloomington",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Safety",
      acceptanceRate: "76% EA: 86%",
      applicationPortal: "Common",
      earlyOption: "EA",
      annualTuition: "~$40,482",
      applicationFee: "$65",
      superscores: true,
      hasInterview: false,
      hasSupplements: false,
      interestLevel: "Kinda",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://admissions.indiana.edu/",
      benefits: "High acceptance rate; vibrant campus life; strong business and arts programs",
      downfalls: "Large size may feel overwhelming; variable weather",
      notes: "High out-of-state acceptance",
      majorDevelopmentScore: 7,
      targetMajor: "Information Systems Major",
      majorReasoning: "Because of the underdeveloped nature of the school's Cybersecurity pathway, I feel that taking this information systems major supports me more in both knowledge and application.",
    },
    deadlines: [
      { type: "ea", deadline_date: "2025-11-01" },
      { type: "rd", deadline_date: "2026-06-01", notes: "Rolling" },
    ],
  },
  {
    name: "University of Maryland College Park",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Target",
      acceptanceRate: "42%",
      applicationPortal: "Common",
      earlyOption: "EA",
      annualTuition: "~$40,306",
      applicationFee: "$75",
      superscores: true,
      hasInterview: false,
      hasSupplements: false,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://admissions.umd.edu/",
      benefits: "Strong engineering and computer science; proximity to DC for internships",
      downfalls: "Competitive out-of-state rate; traffic and urban sprawl",
      notes: "Priority for EA; limited enrollment programs competitive",
      majorDevelopmentScore: 9,
      targetMajor: "Information Systems Major at the Robert H. Smith School of Business",
      majorReasoning: "UMD offers a lot of majors with various depths in technical knowledge and business involvement. I want the normal college experience.",
    },
    deadlines: [
      { type: "ea", deadline_date: "2025-11-01" },
      { type: "rd", deadline_date: "2026-01-20" },
    ],
  },
  {
    name: "University of Texas at Austin",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Reach",
      acceptanceRate: "10-12%",
      applicationPortal: "Common",
      earlyOption: "EA",
      annualTuition: "~$40,000",
      applicationFee: "$90",
      superscores: true,
      hasInterview: false,
      hasSupplements: false,
      interestLevel: "Kinda",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://admissions.utexas.edu/",
      benefits: "Flagship university; strong alumni network; Austin's tech and music scene",
      downfalls: "Very low out-of-state acceptance; high cost for non-residents",
      notes: "Very competitive for out-of-state",
      majorDevelopmentScore: 7,
      targetMajor: "Bachelor of Science in Informatics",
      majorReasoning: "Hands-on major driven on technical computing, programming, and systems engineering.",
    },
    deadlines: [
      { type: "ea", deadline_date: "2025-10-15" },
      { type: "rd", deadline_date: "2025-12-01" },
    ],
  },
  {
    name: "Carnegie Mellon University",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Reach",
      acceptanceRate: "11% EA: 14%",
      applicationPortal: "Common",
      earlyOption: "EA",
      annualTuition: "~$64,596",
      applicationFee: "$75",
      superscores: true,
      hasInterview: "Optional",
      hasSupplements: true,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://www.cmu.edu/admission/",
      benefits: "Elite STEM and arts programs; innovative research; Pittsburgh's growing tech scene",
      downfalls: "Extremely competitive; high tuition; urban but smaller city",
      notes: "Highly selective by college (e.g., Computer Science 7%)",
      majorDevelopmentScore: 10,
      targetMajor: "Information Systems Major",
      majorReasoning: "The only major in the School of Information for CMU. You learn in-demand technical skills ranging from data science to physical computing.",
    },
    deadlines: [
      { type: "ed", deadline_date: "2025-11-01" },
      { type: "rd", deadline_date: "2026-01-01" },
    ],
  },
  {
    name: "Georgia State University",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Safety",
      acceptanceRate: "~50%",
      applicationPortal: "Common",
      earlyOption: "EA",
      annualTuition: "~$25,692",
      applicationFee: "$60",
      superscores: true,
      hasInterview: false,
      hasSupplements: false,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://admissions.gsu.edu/",
      benefits: "Affordable tuition; strong business and law programs; Atlanta location for opportunities",
      downfalls: "Lower prestige; commuter-heavy campus",
      notes: "High acceptance for publics; urban campus in Atlanta",
      majorDevelopmentScore: 8,
      targetMajor: "Computer Information Systems, B.B.A.",
      majorReasoning: "Ranked #8 in the US. Applications in cybersecurity, data analytics, and application development. They offer field-study classes.",
    },
    deadlines: [
      { type: "ea", deadline_date: "2025-11-15" },
      { type: "rd", deadline_date: "2026-06-01", notes: "Rolling" },
    ],
  },
  {
    name: "Pennsylvania State University",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Safety",
      acceptanceRate: "~59%",
      applicationPortal: "Common",
      earlyOption: "EA",
      annualTuition: "~$40,188",
      applicationFee: "$65",
      superscores: true,
      hasInterview: false,
      hasSupplements: false,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://admissions.psu.edu/",
      benefits: "Large alumni network; strong engineering and business; vibrant college town",
      downfalls: "Competitive for main campus; cold weather",
      majorDevelopmentScore: 8,
      targetMajor: "Information Sciences and Technology (IST), B.S.",
      majorReasoning: "Well-known flagship degree for tech at Penn State. Opens job opportunities as Cybersecurity Analyst and Technical Consultant.",
    },
    deadlines: [
      { type: "ea", deadline_date: "2025-11-01" },
      { type: "rd", deadline_date: "2026-06-01", notes: "Rolling" },
    ],
  },
  {
    name: "University of Illinois Urbana-Champaign",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Target",
      acceptanceRate: "30%",
      applicationPortal: "Common",
      earlyOption: "EA",
      annualTuition: "~$36,760",
      applicationFee: "$75",
      superscores: true,
      hasInterview: false,
      hasSupplements: true,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://admissions.illinois.edu/",
      benefits: "Top engineering and CS programs; Big Ten resources; research opportunities",
      downfalls: "Lower acceptance rate; Midwest location",
      notes: "Highly competitive by major (e.g., CS ~7%); strong research focus",
      majorDevelopmentScore: 9,
      targetMajor: "Information Sciences, BS",
      majorReasoning: "Covers everything in IT from cloud architecture to cybersecurity governance. Most prestigious of the 3 Information majors at UIUC.",
    },
    deadlines: [
      { type: "ea", deadline_date: "2025-11-01" },
      { type: "rd", deadline_date: "2026-01-05" },
    ],
  },
  {
    name: "Arizona State University",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Safety",
      acceptanceRate: "90%",
      applicationPortal: "Separate",
      earlyOption: "Rolling",
      annualTuition: "~$32,193",
      applicationFee: "$70",
      superscores: true,
      hasInterview: false,
      hasSupplements: false,
      interestLevel: null,
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://admission.asu.edu/",
      benefits: "High acceptance; strong online options; growing tech hub in Phoenix",
      downfalls: "Large size; hot climate",
      notes: "Very high acceptance; multiple campuses; competency-based admission",
      majorDevelopmentScore: 8,
      targetMajor: "Computer Information Systems, BS",
      majorReasoning: "Prestigious CIS degree. Would also take a minor in CS to prove real technical knowledge.",
    },
    deadlines: [
      { type: "rd", deadline_date: "2026-05-01", notes: "Rolling; priority May 1" },
    ],
  },
  {
    name: "University of Washington",
    country: "USA",
    status: "applying",
    metadata: {
      admissionTier: "Super reach",
      acceptanceRate: "1-2%",
      applicationPortal: "Common",
      earlyOption: "RD",
      annualTuition: "~$44,640",
      applicationFee: "$80",
      superscores: true,
      hasInterview: false,
      hasSupplements: true,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://admit.washington.edu/",
      benefits: "World-class research/STEM programs; Seattle's innovation ecosystem and outdoor access; large alumni network",
      downfalls: "Higher non-resident tuition; no early admission rounds; competitive for popular majors; rainy weather",
      notes: "No early options; holistic review focused on GPA, rigor, essays, activities",
      majorDevelopmentScore: 9,
      targetMajor: null,
      majorReasoning: null,
    },
    deadlines: [
      { type: "rd", deadline_date: "2025-11-15" },
    ],
  },
  {
    name: "University of Waterloo",
    country: "Canada",
    status: "applying",
    metadata: {
      admissionTier: "Reach",
      acceptanceRate: "6-12%",
      applicationPortal: "OUAC",
      earlyOption: "RD",
      annualTuition: "~$52,807",
      applicationFee: "$100",
      superscores: false,
      hasInterview: "Optional",
      hasSupplements: true,
      interestLevel: "Kinda",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://uwaterloo.ca/future-students/admissions",
      benefits: "World-leading co-op program (earn while learning); top CS/Engineering; high post-grad outcomes",
      downfalls: "Extremely competitive for popular programs; intense workload; cold winters",
      notes: "Co-op powerhouse; AIF critical for holistic review",
      majorDevelopmentScore: null,
      targetMajor: null,
      majorReasoning: null,
    },
    deadlines: [
      { type: "rd", deadline_date: "2026-01-30" },
    ],
  },
  {
    name: "University of Toronto",
    country: "Canada",
    status: "applying",
    metadata: {
      admissionTier: "Target",
      acceptanceRate: "5-10%",
      applicationPortal: "OUAC",
      earlyOption: "RD",
      annualTuition: "~$47,013",
      applicationFee: "$130",
      superscores: true,
      hasInterview: false,
      hasSupplements: true,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://future.utoronto.ca/apply/",
      benefits: "Prestigious global ranking; vast program options; Toronto's opportunities/internships",
      downfalls: "Very large classes; competitive/impersonal feel; high cost for internationals",
      notes: "Multi-campus (St. George, Mississauga, Scarborough)",
      majorDevelopmentScore: null,
      targetMajor: null,
      majorReasoning: null,
    },
    deadlines: [
      { type: "rd", deadline_date: "2026-01-15" },
    ],
  },
  {
    name: "University of British Columbia",
    country: "Canada",
    status: "applying",
    metadata: {
      admissionTier: "Safety",
      acceptanceRate: "30%",
      applicationPortal: "Separate",
      earlyOption: "RD",
      annualTuition: "~$40,000",
      applicationFee: "$100-150",
      superscores: false,
      hasInterview: false,
      hasSupplements: true,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://you.ubc.ca/applying-ubc/",
      benefits: "Top research/STEM; beautiful campus/outdoors; Vancouver tech/Asia-Pacific ties",
      downfalls: "High international tuition; competitive for top programs; rainy weather",
      notes: "Personal Profile very important",
      majorDevelopmentScore: null,
      targetMajor: null,
      majorReasoning: null,
    },
    deadlines: [
      { type: "rd", deadline_date: "2026-01-15" },
    ],
  },
  {
    name: "ETH Zürich",
    country: "Switzerland",
    status: "applying",
    metadata: {
      admissionTier: "Reach",
      acceptanceRate: "25-30%",
      applicationPortal: "Separate",
      earlyOption: "RD",
      annualTuition: "4,000 CHF/year",
      applicationFee: "~200 CHF",
      superscores: false,
      hasInterview: false,
      hasSupplements: false,
      interestLevel: "Yes",
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://ethz.ch/en/studies/bachelor/application.html",
      benefits: "Top global STEM ranking; innovative research; high employability; Zurich's quality of life",
      downfalls: "Mostly German-taught bachelor's; entrance exam hurdle; high living costs; tripled fees for internationals starting 2025",
      notes: "Bachelor's mostly in German; entrance exam often required for non-equivalent diplomas",
      majorDevelopmentScore: null,
      targetMajor: null,
      majorReasoning: null,
    },
    deadlines: [
      { type: "rd", deadline_date: "2025-11-01", notes: "Application window Nov 1 - Apr 30" },
    ],
  },
  {
    name: "University of Amsterdam",
    country: "Netherlands",
    status: "applying",
    metadata: {
      admissionTier: "Reach",
      acceptanceRate: "14-22%",
      applicationPortal: "Separate",
      earlyOption: "RD",
      annualTuition: "~\u20AC5,000/year",
      applicationFee: "\u20AC100",
      superscores: true,
      hasInterview: false,
      hasSupplements: true,
      interestLevel: null,
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://www.uva.nl/en/education/bachelor-s",
      benefits: "Prestigious in humanities/social sciences; English programs; Amsterdam's culture/startup scene",
      downfalls: "Very selective for popular programs; high institutional fees for non-EU; large classes",
      notes: "Many English-taught bachelor's; selective programs have quotas/numerus fixus",
      majorDevelopmentScore: null,
      targetMajor: null,
      majorReasoning: null,
    },
    deadlines: [
      { type: "rd", deadline_date: "2026-01-15" },
    ],
  },
  {
    name: "École Polytechnique",
    country: "France",
    status: "applying",
    metadata: {
      admissionTier: "Reach",
      acceptanceRate: "10-15%",
      applicationPortal: "Separate",
      earlyOption: "RD",
      annualTuition: "~\u20AC15,000/year",
      applicationFee: "\u20AC100",
      superscores: true,
      hasInterview: true,
      hasSupplements: true,
      interestLevel: null,
      wouldBeHappy: true,
      visited: false,
      admissionsUrl: "https://www.polytechnique.edu/en",
      benefits: "Elite French engineering school; strong research/math; international program; alumni network",
      downfalls: "Extremely competitive; high workload; French culture/language outside program",
      notes: "Highly selective Bachelor of Science (English-taught); international cohort ~60%",
      majorDevelopmentScore: null,
      targetMajor: null,
      majorReasoning: null,
    },
    deadlines: [
      { type: "rd", deadline_date: "2026-02-01", notes: "Jan/Feb (TBD)" },
    ],
  },
  {
    name: "Sorbonne University",
    country: "France",
    status: "applying",
    metadata: {
      admissionTier: "Target",
      acceptanceRate: "20-28%",
      applicationPortal: "Separate",
      earlyOption: "RD",
      annualTuition: "~\u20AC175/year",
      applicationFee: "\u20AC100",
      superscores: false,
      hasInterview: false,
      hasSupplements: false,
      interestLevel: null,
      wouldBeHappy: null,
      visited: false,
      admissionsUrl: "https://www.sorbonne-universite.fr/en",
      benefits: "Very affordable tuition; strong sciences/humanities; Paris location/culture",
      downfalls: "Mostly French-taught; bureaucratic process (Campus France); large/impersonal classes",
      notes: "Public French uni; many programs in French; some English",
      majorDevelopmentScore: null,
      targetMajor: null,
      majorReasoning: null,
    },
    deadlines: [],
  },
  {
    name: "University of Oxford",
    country: "UK",
    status: "researching",
    metadata: {
      admissionTier: "Reach",
      acceptanceRate: "~17%",
      applicationPortal: "UCAS",
      earlyOption: "RD",
      annualTuition: "~\u00A326,770/year",
      applicationFee: null,
      superscores: false,
      hasInterview: true,
      hasSupplements: true,
      interestLevel: "Yes",
      wouldBeHappy: null,
      visited: false,
      admissionsUrl: "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/for-international-students",
      benefits: "World's top university; PPE and Mathematics world-class; exceptional alumni/research",
      downfalls: "Extremely competitive; interview required; no superscoring",
      notes: "Courses considered: PPE and Mathematics. Tests: TSA (for PPE), MAT (for Maths). Requires SAT 1470+ or ACT 32+. 3+ 5's on AP tests. No superscoring.",
      majorDevelopmentScore: null,
      targetMajor: null,
      majorReasoning: null,
      oxfordSpecific: {
        coursesConsidered: ["PPE (Philosophy, Politics, Economics)", "Mathematics"],
        requiredTests: ["TSA", "MAT"],
        satMinimum: 1470,
        actMinimum: 32,
        apRequirement: "3+ fives on AP tests",
        resources: {
          tsa: "https://www.ox.ac.uk/admissions/undergraduate/applying-to-oxford/tests/tsa",
          mat: "https://www.maths.ox.ac.uk/study-here/undergraduate-study/maths-admissions-test",
          ppe: "https://www.ox.ac.uk/admissions/undergraduate/courses-listing/philosophy-politics-and-economics",
          ppeReadings: "https://drive.google.com/drive/folders/16--7NbA1Q66OAwMmOxKX0_IO4fkWYPPF",
        },
      },
    },
    deadlines: [
      { type: "rd", deadline_date: "2025-10-15", notes: "UCAS deadline (mid-October for Oxford)" },
    ],
  },
];

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`Seeding ${colleges.length} colleges for user ${userId}…`);

  // Ensure metadata column exists (migration should handle this, but belt-and-suspenders)
  // The migration 004_college_metadata.sql adds the column.

  for (const c of colleges) {
    // Upsert college by name + user_id
    const { data: existing } = await db
      .from("colleges")
      .select("id")
      .eq("user_id", userId)
      .eq("name", c.name)
      .maybeSingle();

    let collegeId: string;

    if (existing) {
      // Update
      const { error } = await db
        .from("colleges")
        .update({
          country: c.country,
          status: c.status,
          metadata: c.metadata,
        })
        .eq("id", existing.id);

      if (error) {
        console.error(`  [ERROR] Update ${c.name}:`, error.message);
        continue;
      }
      collegeId = existing.id;
      console.log(`  Updated: ${c.name}`);
    } else {
      // Insert
      const { data, error } = await db
        .from("colleges")
        .insert({
          user_id: userId,
          name: c.name,
          country: c.country,
          status: c.status,
          metadata: c.metadata,
        })
        .select("id")
        .single();

      if (error || !data) {
        console.error(`  [ERROR] Insert ${c.name}:`, error?.message);
        continue;
      }
      collegeId = data.id;
      console.log(`  Inserted: ${c.name}`);
    }

    // Seed deadlines (delete existing for this college, then re-insert)
    if (c.deadlines.length > 0) {
      await db.from("college_deadlines").delete().eq("college_id", collegeId).eq("user_id", userId);

      const deadlineRows = c.deadlines.map((d) => ({
        user_id: userId,
        college_id: collegeId,
        type: d.type,
        deadline_date: d.deadline_date,
        notes: d.notes ?? null,
      }));

      const { error } = await db.from("college_deadlines").insert(deadlineRows);
      if (error) {
        console.error(`  [ERROR] Deadlines for ${c.name}:`, error.message);
      } else {
        console.log(`    + ${deadlineRows.length} deadline(s)`);
      }
    }
  }

  console.log("Done!");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
