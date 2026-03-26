"use client";

import type {
  College,
  CollegeDeadline,
  CollegeEssay,
  CollegeRequirement,
  CollegeStatus,
} from "@/types/college";
import { K } from "./constants";
import { PipelineWidget } from "./pipeline-widget";
import { DeadlinesWidget } from "./deadlines-widget";
import { EssaysWidget } from "./essays-widget";
import { ActionItemsWidget } from "./action-items-widget";

interface Props {
  colleges: College[];
  deadlines: CollegeDeadline[];
  essays: CollegeEssay[];
  requirements: CollegeRequirement[];
  onToggleRequirement: (id: string, completed: boolean) => void;
  onNavigateToColleges: () => void;
  onSelectCollege: (id: string) => void;
  onUpdateStatus: (id: string, status: CollegeStatus) => void;
}

export function CollegeDashboardView({
  colleges,
  deadlines,
  essays,
  requirements,
  onToggleRequirement,
  onNavigateToColleges,
  onSelectCollege,
  onUpdateStatus,
}: Props) {
  const totalSchools = colleges.length;
  const applicationsSent = colleges.filter(
    (c) => c.status !== "researching"
  ).length;
  const acceptances = colleges.filter(
    (c) => c.status === "accepted" || c.status === "enrolled"
  ).length;

  // Next deadline
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const futureDeadlines = deadlines
    .filter((d) => new Date(d.deadline_date) >= now)
    .sort((a, b) => a.deadline_date.localeCompare(b.deadline_date));
  const nextDeadline = futureDeadlines[0];
  const nextDeadlineDays = nextDeadline
    ? Math.ceil(
        (new Date(nextDeadline.deadline_date).getTime() - now.getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  const completedReqs = requirements.filter((r) => r.completed).length;
  const totalReqs = requirements.length;
  const reqPercent =
    totalReqs > 0 ? Math.round((completedReqs / totalReqs) * 100) : 0;

  return (
    <div className="h-[calc(100vh-8rem)] overflow-y-auto">
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
        {/* ── Header ── */}
        <div className="mb-6 md:mb-8">
          <h1 className="font-display text-[22px] font-bold text-[#1E1E1C] md:text-[26px]">
            College Applications
          </h1>
          <p className="mt-1 text-[13px] text-[#6E6C66]">
            {totalSchools} school{totalSchools !== 1 ? "s" : ""} tracked
            {applicationsSent > 0
              ? ` · ${applicationsSent} in progress`
              : ""}
          </p>
        </div>

        {/* ── Hero stats card ── */}
        <div className="relative mb-6 overflow-hidden rounded-2xl border border-[#E4E2DC] bg-[#FFFFFF] p-6 md:p-8">
          <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#6E6C66]">
                Application Progress
              </div>
              <div className="mt-1 font-display text-4xl font-bold text-[#1E1E1C] md:text-5xl">
                {reqPercent}%
              </div>
              <div className="mt-2 text-[12px] text-[#6E6C66]">
                {completedReqs} of {totalReqs} requirements complete
              </div>
              {/* Mini progress bar */}
              <div className="mt-2.5 h-1.5 w-48 overflow-hidden rounded-full bg-[#ECEAE5]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${reqPercent}%`,
                    background:
                      reqPercent === 100 ? K.green : K.indigo,
                  }}
                />
              </div>
            </div>

            <div className="flex gap-6">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E6C66]">
                  Acceptances
                </span>
                <span
                  className="text-lg font-bold"
                  style={{ color: acceptances > 0 ? K.green : K.muted }}
                >
                  {acceptances}
                </span>
              </div>
              <div className="h-10 w-[1px] bg-[#E4E2DC]" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E6C66]">
                  Next Deadline
                </span>
                <span
                  className="text-lg font-bold"
                  style={{
                    color:
                      nextDeadlineDays !== null
                        ? nextDeadlineDays <= 7
                          ? K.red
                          : nextDeadlineDays <= 30
                            ? K.amber
                            : K.green
                        : K.muted,
                  }}
                >
                  {nextDeadlineDays !== null
                    ? nextDeadlineDays === 0
                      ? "Today"
                      : `${nextDeadlineDays}d`
                    : "—"}
                </span>
              </div>
              <div className="h-10 w-[1px] bg-[#E4E2DC]" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E6C66]">
                  Essays Done
                </span>
                <span className="text-lg font-bold" style={{ color: K.blue }}>
                  {essays.filter((e) => e.status === "done").length}/
                  {essays.length || 0}
                </span>
              </div>
            </div>
          </div>
          {/* Decorative gradient */}
          <div
            className="absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[80px]"
            style={{ background: `${K.indigo}1a` }}
          />
        </div>

        {/* ── KPI row ── */}
        <div className="mb-6 grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3.5">
          {[
            {
              label: "Total Schools",
              value: totalSchools,
              color: K.indigo,
              sub: "On your list",
            },
            {
              label: "In Progress",
              value: applicationsSent,
              color: K.blue,
              sub: "Applying or beyond",
            },
            {
              label: "Acceptances",
              value: acceptances,
              color: K.green,
              sub: "Admitted schools",
            },
            {
              label: "Completion",
              value: `${reqPercent}%`,
              color: reqPercent === 100 ? K.green : K.indigo,
              sub: `${completedReqs}/${totalReqs} items`,
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] px-4 py-3.5 md:rounded-[14px] md:px-6 md:py-5"
            >
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E6C66] md:mb-2.5 md:text-[11px]">
                {kpi.label}
              </div>
              <div
                className="font-display text-xl font-bold leading-none md:text-[26px]"
                style={{ color: kpi.color }}
              >
                {kpi.value}
              </div>
              <div className="mt-2 text-[11px] text-[#6E6C66]">{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* ── Pipeline ── */}
        <div className="mb-6">
          <PipelineWidget
            colleges={colleges}
            onSelectCollege={onSelectCollege}
            onUpdateStatus={onUpdateStatus}
          />
        </div>

        {/* ── Two-column: Deadlines + Essays ── */}
        <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-[3fr_2fr] md:gap-4">
          <DeadlinesWidget colleges={colleges} deadlines={deadlines} />
          <EssaysWidget essays={essays} />
        </div>

        {/* ── Action Items ── */}
        <div className="mb-6">
          <ActionItemsWidget
            colleges={colleges}
            requirements={requirements}
            onToggleRequirement={onToggleRequirement}
          />
        </div>

        {/* ── CTA ── */}
        <div className="pb-8 text-center">
          <button
            onClick={onNavigateToColleges}
            className="rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-6 py-2.5 text-[13px] font-semibold text-[#3C3B38] transition-colors hover:border-[#E4E2DC] hover:bg-[#ECEAE5] hover:text-[#1E1E1C]"
          >
            View All Colleges →
          </button>
        </div>
      </div>
    </div>
  );
}
