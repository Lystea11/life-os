"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { TestType, TestScore, TestGoal, InSchoolEntry, TestTypeWithData, TestsTab } from "@/types/tests";
import { T, TABS } from "./constants";
import { useIsMobile } from "@/components/modules/finance/hooks";
import { StandardizedTab } from "./standardized-tab";
import { InSchoolTab } from "./in-school-tab";
import { ScoreDrawer } from "./score-drawer";
import { GoalDrawer } from "./goal-drawer";

export function TestsShell() {
  const m = useIsMobile();
  const [tab, setTab] = useState<TestsTab>("standardized");

  // ── Data state ──
  const [testTypes, setTestTypes] = useState<TestType[]>([]);
  const [scores, setScores] = useState<TestScore[]>([]);
  const [goals, setGoals] = useState<TestGoal[]>([]);
  const [inSchoolEntries, setInSchoolEntries] = useState<InSchoolEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [inSchoolLoading, setInSchoolLoading] = useState(false);
  const [inSchoolLoaded, setInSchoolLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Drawer state ──
  const [scoreDrawerOpen, setScoreDrawerOpen] = useState(false);
  const [goalDrawerOpen, setGoalDrawerOpen] = useState(false);
  const [activeTestTypeId, setActiveTestTypeId] = useState<string | null>(null);

  // ── Fetch on mount ──
  useEffect(() => {
    (async () => {
      try {
        const [typesRes, scoresRes, goalsRes] = await Promise.all([
          fetch("/api/tests/types"),
          fetch("/api/tests/scores"),
          fetch("/api/tests/goals"),
        ]);
        if (!typesRes.ok || !scoresRes.ok || !goalsRes.ok)
          throw new Error("Failed to load tests data");
        const [typesData, scoresData, goalsData] = await Promise.all([
          typesRes.json(),
          scoresRes.json(),
          goalsRes.json(),
        ]);
        setTestTypes(typesData);
        setScores(scoresData);
        setGoals(goalsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Lazy load in-school data ──
  useEffect(() => {
    if (tab !== "inschool" || inSchoolLoaded) return;
    (async () => {
      setInSchoolLoading(true);
      try {
        const res = await fetch("/api/tests/in-school");
        if (!res.ok) throw new Error("Failed to load in-school data");
        setInSchoolEntries(await res.json());
        setInSchoolLoaded(true);
      } catch {
        // silently fail; empty state is shown
      } finally {
        setInSchoolLoading(false);
      }
    })();
  }, [tab, inSchoolLoaded]);

  // ── Derived: TestTypeWithData ──
  const standardizedData = useMemo<TestTypeWithData[]>(() => {
    return testTypes
      .filter((t) => t.category === "standardized")
      .map((type) => {
        const typeScores = scores
          .filter((s) => s.test_type_id === type.id)
          .sort((a, b) => (a.date > b.date ? 1 : a.date < b.date ? -1 : 0));
        const goal = goals.find((g) => g.test_type_id === type.id) ?? null;

        let bestScore = 0;
        let bestMaxScore = 0;
        let latestScore = 0;
        let latestMaxScore = 0;

        if (typeScores.length > 0) {
          // Best = highest score
          const best = typeScores.reduce((a, b) => (b.score > a.score ? b : a));
          bestScore = best.score;
          bestMaxScore = best.max_score;

          // Latest = most recent date
          const latest = typeScores[typeScores.length - 1];
          latestScore = latest.score;
          latestMaxScore = latest.max_score;
        }

        return { type, scores: typeScores, goal, bestScore, bestMaxScore, latestScore, latestMaxScore };
      });
  }, [testTypes, scores, goals]);

  // ── CRUD callbacks ──
  const addTestType = useCallback(async (name: string, category: "standardized") => {
    const res = await fetch("/api/tests/types", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category }),
    });
    if (!res.ok) return;
    const newType: TestType = await res.json();
    setTestTypes((prev) => [...prev, newType]);
  }, []);

  const deleteTestType = useCallback(async (id: string) => {
    const res = await fetch("/api/tests/types", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setTestTypes((prev) => prev.filter((t) => t.id !== id));
      setScores((prev) => prev.filter((s) => s.test_type_id !== id));
      setGoals((prev) => prev.filter((g) => g.test_type_id !== id));
    }
  }, []);

  const saveScore = useCallback(async (score: Omit<TestScore, "id" | "source">) => {
    const res = await fetch("/api/tests/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(score),
    });
    if (!res.ok) return;
    const saved: TestScore = await res.json();
    setScores((prev) => [saved, ...prev]);
  }, []);

  const deleteScore = useCallback(async (id: string) => {
    const res = await fetch("/api/tests/scores", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setScores((prev) => prev.filter((s) => s.id !== id));
    }
  }, []);

  const saveGoal = useCallback(async (goal: { test_type_id: string; target_score: number; target_date: string | null }) => {
    const res = await fetch("/api/tests/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(goal),
    });
    if (!res.ok) return;
    const saved: TestGoal = await res.json();
    setGoals((prev) => {
      const filtered = prev.filter((g) => g.test_type_id !== saved.test_type_id);
      return [...filtered, saved];
    });
  }, []);

  const deleteGoal = useCallback(async (id: string) => {
    const res = await fetch("/api/tests/goals", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setGoals((prev) => prev.filter((g) => g.id !== id));
    }
  }, []);

  const syncEdsby = useCallback(async () => {
    setInSchoolLoading(true);
    try {
      await fetch("/api/grades/sync", { method: "POST" });
      const res = await fetch("/api/tests/in-school");
      if (res.ok) {
        setInSchoolEntries(await res.json());
        setInSchoolLoaded(true);
      }
    } finally {
      setInSchoolLoading(false);
    }
  }, []);

  // ── Drawer helpers ──
  const openScoreDrawer = (testTypeId: string) => {
    setActiveTestTypeId(testTypeId);
    setScoreDrawerOpen(true);
  };

  const openGoalDrawer = (testTypeId: string) => {
    setActiveTestTypeId(testTypeId);
    setGoalDrawerOpen(true);
  };

  const activeTypeData = standardizedData.find((d) => d.type.id === activeTestTypeId);

  // ── Loading / Error states ──
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ background: T.teal }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round">
            <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
          </svg>
        </div>
        <div className="text-sm text-[#6E6C66]">Loading Tests…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <div className="text-3xl">⚠️</div>
        <div className="text-base font-bold text-[#1E1E1C]">Could not load data</div>
        <div className="max-w-[400px] text-[13px] text-[#6E6C66]">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Tab switcher */}
      <div className="mb-5 flex items-center gap-1 border-b border-[#E4E2DC] pb-3">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-medium transition-colors"
              style={{
                background: active ? T.tealLight : "transparent",
                color: active ? T.tealDark : T.muted,
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {tab === "standardized" && (
        <StandardizedTab
          testTypesWithData={standardizedData}
          onAddTestType={addTestType}
          onDeleteTestType={deleteTestType}
          onAddScore={openScoreDrawer}
          onSetGoal={openGoalDrawer}
        />
      )}
      {tab === "inschool" && (
        <InSchoolTab
          entries={inSchoolEntries}
          loading={inSchoolLoading}
          onSync={syncEdsby}
        />
      )}

      {/* Drawers */}
      <ScoreDrawer
        open={scoreDrawerOpen}
        onClose={() => setScoreDrawerOpen(false)}
        onSave={saveScore}
        testTypes={testTypes}
        activeTestTypeId={activeTestTypeId}
      />
      <GoalDrawer
        open={goalDrawerOpen}
        onClose={() => setGoalDrawerOpen(false)}
        onSave={saveGoal}
        testTypeId={activeTestTypeId}
        testTypeName={activeTypeData?.type.name ?? ""}
        existingGoal={activeTypeData?.goal ?? null}
        bestScore={activeTypeData?.bestScore ?? 0}
      />
    </div>
  );
}
