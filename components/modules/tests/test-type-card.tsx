"use client";

import { useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import type { TestTypeWithData } from "@/types/tests";
import { T, SCORE_LINE_COLORS } from "./constants";

interface Props {
  data: TestTypeWithData;
  onAddScore: () => void;
  onSetGoal: () => void;
  onDelete: () => void;
}

export function TestTypeCard({ data, onAddScore, onSetGoal, onDelete }: Props) {
  const { type, scores, goal, bestScore, bestMaxScore, latestScore, latestMaxScore } = data;

  // Build chart data: pivot scores by date with subject areas as keys
  const { chartData, subjectAreas } = useMemo(() => {
    const areas = new Set<string>();
    scores.forEach((s) => areas.add(s.subject_area ?? "Overall"));

    const dateMap: Record<string, Record<string, number>> = {};
    for (const s of scores) {
      const key = s.subject_area ?? "Overall";
      if (!dateMap[s.date]) dateMap[s.date] = {};
      dateMap[s.date][key] = s.score;
    }

    const sorted = Object.entries(dateMap)
      .sort(([a], [b]) => (a > b ? 1 : a < b ? -1 : 0))
      .map(([date, vals]) => ({ date: date.slice(5), ...vals }));

    return { chartData: sorted, subjectAreas: Array.from(areas) };
  }, [scores]);

  // Goal progress
  const goalProgress = goal && bestMaxScore > 0
    ? Math.min((bestScore / goal.target_score) * 100, 100)
    : null;

  const goalColor = goalProgress !== null
    ? goalProgress >= 80 ? T.green
      : goalProgress >= 50 ? T.amber
      : T.red
    : T.muted;

  return (
    <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] p-4 md:rounded-[14px] md:p-6">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between">
        <div className="text-[15px] font-bold text-[#1E1E1C]">{type.name}</div>
        <button
          onClick={onDelete}
          className="rounded-md p-1.5 text-[#AEABA5] transition-colors hover:text-[#A06060]"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <path d="M3 6h18" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" />
          </svg>
        </button>
      </div>

      {/* Stats row */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatCell label="Best" value={bestScore > 0 ? `${bestScore}/${bestMaxScore}` : "—"} />
        <StatCell label="Latest" value={latestScore > 0 ? `${latestScore}/${latestMaxScore}` : "—"} />
        <StatCell label="Tests" value={String(scores.length)} />
      </div>

      {/* Score history chart */}
      {chartData.length > 0 && (
        <div className="mb-4">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">
            Score History
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="2 4" stroke={T.border} vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: T.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: T.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: T.white,
                  border: `1px solid ${T.border}`,
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              {subjectAreas.map((area, i) => (
                <Line
                  key={area}
                  type="monotone"
                  dataKey={area}
                  name={area}
                  stroke={SCORE_LINE_COLORS[i % SCORE_LINE_COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 3, fill: SCORE_LINE_COLORS[i % SCORE_LINE_COLORS.length] }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          {subjectAreas.length > 1 && (
            <div className="mt-2 flex flex-wrap gap-3">
              {subjectAreas.map((area, i) => (
                <div key={area} className="flex items-center gap-1.5 text-[11px] text-[#6E6C66]">
                  <div
                    className="h-2 w-2 rounded-sm"
                    style={{ background: SCORE_LINE_COLORS[i % SCORE_LINE_COLORS.length] }}
                  />
                  {area}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Goal progress bar */}
      {goal && (
        <div className="mb-4">
          <div className="mb-1.5 flex items-baseline justify-between">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">
              Goal: {goal.target_score}{goal.target_date ? ` by ${goal.target_date}` : ""}
            </div>
            <div className="text-[11px] font-bold" style={{ color: goalColor }}>
              {goalProgress !== null ? `${Math.round(goalProgress)}%` : "—"}
            </div>
          </div>
          <div className="h-2 rounded-full bg-[#ECEAE5]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${goalProgress ?? 0}%`,
                background: goalColor,
              }}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onAddScore}
          className="flex-1 rounded-lg py-2.5 text-[13px] font-bold text-white"
          style={{ background: T.teal }}
        >
          Add Score
        </button>
        <button
          onClick={onSetGoal}
          className="flex-1 rounded-lg border-[1.5px] py-2.5 text-[13px] font-semibold transition-colors"
          style={{
            borderColor: T.teal,
            color: T.tealDark,
            background: T.tealLight,
          }}
        >
          {goal ? "Edit Goal" : "Set Goal"}
        </button>
      </div>
    </div>
  );
}

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[#FAFAF8] px-3 py-2.5 text-center">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6E6C66]">{label}</div>
      <div className="mt-0.5 text-sm font-bold text-[#1E1E1C]">{value}</div>
    </div>
  );
}
