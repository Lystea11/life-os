export type AdmissionTier = "Safety" | "Target" | "Reach" | "Super reach";

export type CollegeStatus =
  | "researching"
  | "applying"
  | "applied"
  | "accepted"
  | "rejected"
  | "waitlisted"
  | "enrolled";

export type DeadlineType = "ed" | "ea" | "rd" | "scholarship";

export type EssayStatus = "not_started" | "drafting" | "reviewing" | "done";

export type EssayType = "portal" | "supplemental";

// ── Scorecard data from College Scorecard API ──

export interface ScorecardData {
  admissions: {
    acceptance_rate: number | null;
    sat_reading_25: number | null;
    sat_reading_75: number | null;
    sat_math_25: number | null;
    sat_math_75: number | null;
    act_25: number | null;
    act_75: number | null;
    test_requirements: number | null; // 1=Required, 2=Recommended, 3=Neither, 5=Considered
  };
  cost: {
    tuition_in_state: number | null;
    tuition_out_state: number | null;
    avg_net_price: number | null;
    pell_grant_rate: number | null;
    median_debt: number | null;
  };
  student_body: {
    enrollment: number | null;
    completion_rate_4yr: number | null;
    demographics: {
      white: number | null;
      black: number | null;
      hispanic: number | null;
      asian: number | null;
      aian: number | null;     // American Indian / Alaska Native
      nhpi: number | null;     // Native Hawaiian / Pacific Islander
      two_or_more: number | null;
      nonresident: number | null;
      unknown: number | null;
    };
  };
  outcomes: {
    median_earnings_10yr: number | null;
    median_debt: number | null;
  };
}

export interface ScorecardSearchResult {
  id: number;
  name: string;
  city: string;
  state: string;
  acceptance_rate: number | null;
  size: number | null;
  ownership: number; // 1=Public, 2=Private nonprofit, 3=Private for-profit
}

// ── Application portals ──

export interface ApplicationPortal {
  id: string;
  name: string;
  slug: string;
}

export interface CollegePortal {
  id: string;
  college_id: string;
  portal_id: string;
}

// ── Existing types (extended) ──

export interface CollegeMetadata {
  admissionTier: AdmissionTier;
  acceptanceRate: string;
  applicationPortal: string;
  earlyOption: string;
  annualTuition: string;
  applicationFee: string | null;
  superscores: boolean;
  hasInterview: boolean | "Optional";
  hasSupplements: boolean;
  interestLevel: string | null;
  wouldBeHappy: boolean | null;
  visited: boolean;
  admissionsUrl: string;
  benefits: string;
  downfalls: string;
  notes?: string;
  majorDevelopmentScore: number | null;
  targetMajor: string | null;
  majorReasoning: string | null;
  oxfordSpecific?: {
    coursesConsidered: string[];
    requiredTests: string[];
    satMinimum: number;
    actMinimum: number;
    apRequirement: string;
    resources: Record<string, string>;
  };
}

export interface College {
  id: string;
  name: string;
  country: string | null;
  website: string | null;
  status: CollegeStatus;
  metadata: CollegeMetadata | null;
  scorecard_id: number | null;
  city: string | null;
  state: string | null;
  ownership: number | null;
  locale: number | null;
  scorecard_data: ScorecardData | null;
}

export interface CollegeDeadline {
  id: string;
  college_id: string;
  type: DeadlineType;
  deadline_date: string;
  notes: string | null;
}

export interface CollegeEssay {
  id: string;
  college_id: string | null;
  portal_id: string | null;
  essay_type: EssayType;
  prompt: string | null;
  word_limit: number | null;
  status: EssayStatus;
  content: string | null;
}

export interface CollegeRequirement {
  id: string;
  college_id: string;
  requirement: string;
  completed: boolean;
}

export type CollegeDetailTab =
  | "overview"
  | "major"
  | "checklist"
  | "deadlines"
  | "essays"
  | "portals"
  | "oxford";
