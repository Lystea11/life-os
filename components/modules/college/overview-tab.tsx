"use client";

import { useState } from "react";
import type { College, CollegeStatus } from "@/types/college";
import { K, TIER_COLORS, COUNTRY_FLAGS, OWNERSHIP_LABELS, TEST_REQ_LABELS, DEMOGRAPHICS_LABELS, STATUS_COLORS } from "./constants";

interface Props {
  college: College;
  onUpdateCollege: (id: string, fields: Partial<College>) => void;
  onRemoveCollege: (id: string) => void;
}

export function OverviewTab({ college, onUpdateCollege, onRemoveCollege }: Props) {
  const m = college.metadata;
  const sd = college.scorecard_data;
  const [confirmDelete, setConfirmDelete] = useState(false);

  const tier = m?.admissionTier;
  const tierStyle = tier ? TIER_COLORS[tier] : null;
  const flag = COUNTRY_FLAGS[college.country ?? ""] ?? "";

  // Interest stars
  const interestStars =
    m?.interestLevel === "Yes" ? 3 : m?.interestLevel === "Kinda" ? 2 : !m?.interestLevel ? 0 : 1;

  const handleStatusChange = (status: CollegeStatus) => {
    onUpdateCollege(college.id, { status });
  };

  const handleDelete = () => {
    if (confirmDelete) {
      onRemoveCollege(college.id);
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  // Location string
  const locationParts = [college.city, college.state, college.country].filter(Boolean);
  const location = locationParts.length > 0 ? locationParts.join(", ") : college.country;

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold text-[#1E1E1C]">{college.name}</h2>
          {tierStyle && tier && (
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-bold"
              style={{ background: tierStyle.bg, color: tierStyle.text, border: `1px solid ${tierStyle.border}` }}
            >
              {tier}
            </span>
          )}
          {college.ownership && (
            <span className="rounded-full bg-[#ECEAE5] px-2 py-0.5 text-[10px] font-medium text-[#6E6C66]">
              {OWNERSHIP_LABELS[college.ownership] ?? ""}
            </span>
          )}
        </div>
        <div className="mt-1 flex items-center gap-3 text-[13px] text-[#6E6C66]">
          {location && <span>{flag} {location}</span>}
          {interestStars > 0 && (
            <span>
              {"★".repeat(interestStars)}{"☆".repeat(3 - interestStars)}
            </span>
          )}
        </div>
        {/* Status selector */}
        <div className="mt-2">
          <select
            value={college.status}
            onChange={(e) => handleStatusChange(e.target.value as CollegeStatus)}
            className="rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-2 py-1 text-[11px] font-bold outline-none"
            style={{ color: STATUS_COLORS[college.status]?.color ?? K.muted }}
          >
            {Object.entries(STATUS_COLORS).map(([key, cfg]) => (
              <option key={key} value={key}>{cfg.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ─── Scorecard Sections (only if data exists) ─── */}
      {sd && (
        <>
          {/* Admissions */}
          <Section title="Admissions">
            <div className="grid grid-cols-2 gap-3">
              <BigStat
                label="Acceptance Rate"
                value={sd.admissions.acceptance_rate != null ? `${(sd.admissions.acceptance_rate * 100).toFixed(1)}%` : "N/A"}
                color={sd.admissions.acceptance_rate != null && sd.admissions.acceptance_rate < 0.15 ? K.red : undefined}
              />
              {sd.admissions.test_requirements != null && (
                <StatCard label="Test Policy" value={TEST_REQ_LABELS[sd.admissions.test_requirements] ?? "Unknown"} />
              )}
            </div>
            {/* SAT range */}
            {(sd.admissions.sat_reading_25 != null || sd.admissions.sat_math_25 != null) && (
              <div className="mt-3 flex flex-col gap-2">
                {sd.admissions.sat_reading_25 != null && sd.admissions.sat_reading_75 != null && (
                  <RangeBar label="SAT Reading" low={sd.admissions.sat_reading_25} high={sd.admissions.sat_reading_75} min={200} max={800} color={K.blue} />
                )}
                {sd.admissions.sat_math_25 != null && sd.admissions.sat_math_75 != null && (
                  <RangeBar label="SAT Math" low={sd.admissions.sat_math_25} high={sd.admissions.sat_math_75} min={200} max={800} color={K.indigo} />
                )}
              </div>
            )}
            {/* ACT range */}
            {sd.admissions.act_25 != null && sd.admissions.act_75 != null && (
              <div className="mt-2">
                <RangeBar label="ACT" low={sd.admissions.act_25} high={sd.admissions.act_75} min={1} max={36} color={K.amber} />
              </div>
            )}
          </Section>

          {/* Cost */}
          <Section title="Cost">
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="In-State Tuition" value={fmtDollars(sd.cost.tuition_in_state)} />
              <StatCard label="Out-of-State Tuition" value={fmtDollars(sd.cost.tuition_out_state)} />
              <StatCard label="Avg Net Price" value={fmtDollars(sd.cost.avg_net_price)} />
              <StatCard
                label="Pell Grant Rate"
                value={sd.cost.pell_grant_rate != null ? `${(sd.cost.pell_grant_rate * 100).toFixed(0)}%` : "N/A"}
              />
              <StatCard label="Median Debt" value={fmtDollars(sd.cost.median_debt)} />
            </div>
          </Section>

          {/* Student Body */}
          <Section title="Student Body">
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Enrollment" value={sd.student_body.enrollment?.toLocaleString() ?? "N/A"} />
              <StatCard
                label="4-Year Completion"
                value={sd.student_body.completion_rate_4yr != null ? `${(sd.student_body.completion_rate_4yr * 100).toFixed(0)}%` : "N/A"}
              />
            </div>
            {/* Diversity bar */}
            <DiversityBar demographics={sd.student_body.demographics} />
          </Section>

          {/* Outcomes */}
          <Section title="Outcomes">
            <div className="grid grid-cols-2 gap-3">
              <StatCard label="Median Earnings (10yr)" value={fmtDollars(sd.outcomes.median_earnings_10yr)} valueColor={K.green} />
              <StatCard label="Median Debt" value={fmtDollars(sd.outcomes.median_debt)} />
            </div>
          </Section>
        </>
      )}

      {/* ─── Legacy Stats Grid (for non-scorecard / manual colleges) ─── */}
      {!sd && m && (
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Acceptance Rate" value={m.acceptanceRate} />
          <StatCard label="Application Portal" value={m.applicationPortal} />
          <StatCard label="Early Option" value={m.earlyOption} />
          <StatCard label="Application Fee" value={m.applicationFee ?? "N/A"} />
          <StatCard label="Annual Tuition" value={m.annualTuition} />
          <StatCard
            label="Superscores"
            value={m.superscores ? "Yes" : "No"}
            valueColor={m.superscores ? K.green : K.red}
          />
          <StatCard
            label="Interview"
            value={m.hasInterview === true ? "Yes" : m.hasInterview === "Optional" ? "Optional" : "No"}
          />
          <StatCard
            label="Supplements"
            value={m.hasSupplements ? "Yes" : "No"}
            valueColor={m.hasSupplements ? K.amber : K.muted}
          />
          <StatCard
            label="Would Be Happy?"
            value={m.wouldBeHappy === true ? "Yes" : m.wouldBeHappy === false ? "No" : "--"}
            valueColor={m.wouldBeHappy ? K.green : K.muted}
          />
          <StatCard label="Visited?" value={m.visited ? "Yes" : "No"} />
        </div>
      )}

      {/* ─── Personal Notes ─── */}
      {m?.benefits && (
        <div
          className="rounded-lg border-l-[3px] bg-[#FAFAF8] p-4"
          style={{ borderLeftColor: K.green }}
        >
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">Benefits</div>
          <div className="text-[13px] leading-relaxed text-[#3C3B38]">{m.benefits}</div>
        </div>
      )}

      {m?.downfalls && (
        <div
          className="rounded-lg border-l-[3px] bg-[#FAFAF8] p-4"
          style={{ borderLeftColor: K.red }}
        >
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">Downfalls</div>
          <div className="text-[13px] leading-relaxed text-[#3C3B38]">{m.downfalls}</div>
        </div>
      )}

      {m?.notes && (
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] p-4">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">Notes</div>
          <div className="text-[13px] leading-relaxed text-[#3C3B38]">{m.notes}</div>
        </div>
      )}

      {/* No metadata at all */}
      {!m && !sd && (
        <div className="flex flex-col items-center justify-center py-12 text-center text-[#6E6C66]">
          <div className="mb-3 text-4xl opacity-40">i</div>
          <div className="text-sm font-semibold text-[#3C3B38]">No data available</div>
          <div className="mt-1 text-[13px]">Search and add from the sidebar to auto-populate data.</div>
        </div>
      )}

      {/* ─── Actions ─── */}
      <div className="flex flex-col gap-2">
        {(m?.admissionsUrl || college.website) && (
          <a
            href={m?.admissionsUrl || college.website || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg py-3 text-[13px] font-bold text-white"
            style={{ background: K.indigo }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            Visit Website
          </a>
        )}
        <button
          onClick={handleDelete}
          className="rounded-lg border py-2.5 text-[12px] font-semibold transition-colors"
          style={{
            borderColor: confirmDelete ? K.red : "rgba(248,113,113,0.3)",
            color: confirmDelete ? "#fff" : K.red,
            background: confirmDelete ? K.red : "transparent",
          }}
        >
          {confirmDelete ? "Confirm Remove" : "Remove College"}
        </button>
      </div>
    </div>
  );
}

// ── Helper Components ──

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] p-4">
      <div className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">{title}</div>
      {children}
    </div>
  );
}

function BigStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded-lg bg-[#ECEAE5] px-3.5 py-3">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6E6C66]">{label}</div>
      <div className="mt-0.5 text-xl font-bold" style={{ color: color ?? "#1E1E1C" }}>{value}</div>
    </div>
  );
}

function StatCard({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div className="rounded-lg bg-[#ECEAE5] px-3.5 py-3">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6E6C66]">{label}</div>
      <div className="mt-0.5 text-[13px] font-bold" style={{ color: valueColor ?? "#1E1E1C" }}>{value}</div>
    </div>
  );
}

function RangeBar({ label, low, high, min, max, color }: { label: string; low: number; high: number; min: number; max: number; color: string }) {
  const range = max - min;
  const leftPct = ((low - min) / range) * 100;
  const widthPct = ((high - low) / range) * 100;

  return (
    <div>
      <div className="flex items-center justify-between text-[10px] text-[#6E6C66]">
        <span>{label}</span>
        <span className="font-semibold text-[#3C3B38]">{low} - {high}</span>
      </div>
      <div className="relative mt-1 h-2 w-full overflow-hidden rounded-full bg-[#ECEAE5]">
        <div
          className="absolute top-0 h-full rounded-full"
          style={{ left: `${leftPct}%`, width: `${widthPct}%`, background: color, opacity: 0.7 }}
        />
      </div>
    </div>
  );
}

function DiversityBar({ demographics }: { demographics: Record<string, number | null> }) {
  const entries = DEMOGRAPHICS_LABELS
    .map((d) => ({ ...d, value: demographics[d.key] ?? 0 }))
    .filter((d) => d.value > 0);

  const total = entries.reduce((s, e) => s + e.value, 0);
  if (total === 0) return null;

  return (
    <div className="mt-3">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6E6C66]">Diversity</div>
      {/* Stacked bar */}
      <div className="mt-1.5 flex h-3 w-full overflow-hidden rounded-full">
        {entries.map((e) => (
          <div
            key={e.key}
            style={{ width: `${(e.value / total) * 100}%`, background: e.color }}
            title={`${e.label}: ${(e.value * 100).toFixed(1)}%`}
          />
        ))}
      </div>
      {/* Legend */}
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
        {entries.map((e) => (
          <div key={e.key} className="flex items-center gap-1 text-[10px] text-[#6E6C66]">
            <div className="h-2 w-2 rounded-full" style={{ background: e.color }} />
            {e.label} {(e.value * 100).toFixed(0)}%
          </div>
        ))}
      </div>
    </div>
  );
}

function fmtDollars(n: number | null): string {
  if (n == null) return "N/A";
  return `$${n.toLocaleString()}`;
}
