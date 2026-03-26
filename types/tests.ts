export interface TestType {
  id: string;
  name: string;
  category: "standardized" | "inschool";
}

export interface TestScore {
  id: string;
  test_type_id: string;
  subject_area: string | null;
  score: number;
  max_score: number;
  date: string;
  notes: string;
  source: "manual" | "edsby";
}

export interface TestGoal {
  id: string;
  test_type_id: string;
  target_score: number;
  target_date: string | null;
}

export interface InSchoolEntry {
  id: string;
  subject: string;
  title: string;
  score: number;
  max_score: number;
  date: string;
  source: "manual" | "edsby";
  percentage: number;
}

export interface TestTypeWithData {
  type: TestType;
  scores: TestScore[];
  goal: TestGoal | null;
  bestScore: number;
  bestMaxScore: number;
  latestScore: number;
  latestMaxScore: number;
}

export type TestsTab = "standardized" | "inschool";
