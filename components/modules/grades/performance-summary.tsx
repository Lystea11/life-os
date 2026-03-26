"use client";

import type { EdsByAssignment } from "@/types/grades";
import {
  LETTER_TIERS,
  LETTER_DISPLAY,
  GRADED_LETTER_CODES,
  computeAFGrade,
  normalizeLetterCode,
} from "@/types/grades";

interface Props {
  assignments: EdsByAssignment[];
}

export function PerformanceSummary({ assignments }: Props) {
  const majors = assignments.filter((a) => a.assignmentType === "major");
  const majorStrands = majors.flatMap((a) => a.strands).filter((s) => GRADED_LETTER_CODES.has(normalizeLetterCode(s.letterCode)));

  // Letter distribution (majors only) — normalize codes
  const dist: Record<string, number> = {};
  for (const s of majorStrands) {
    const code = normalizeLetterCode(s.letterCode);
    dist[code] = (dist[code] || 0) + 1;
  }

  const afGrade = computeAFGrade(assignments);

  const lateCount = assignments.filter((a) => a.isLate).length;
  const missingCount = assignments.filter((a) => a.isMissing).length;
  const minorCount = assignments.filter((a) => a.assignmentType === "minor").length;
  const formativeCount = assignments.filter((a) => a.assignmentType === "formative").length;

  return (
    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3">
      {/* Final Grade — A-F */}
      <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] px-4 py-3.5">
        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#6E6C66]">
          Grade
        </div>
        <div className="flex items-baseline gap-2">
          <span
            className="text-2xl font-bold"
            style={{ color: afGrade?.color ?? "#AEABA5" }}
          >
            {afGrade?.letter ?? "–"}
          </span>
          {afGrade && (
            <span className="text-[11px] text-[#6E6C66]">
              {afGrade.numericScore}/1000
            </span>
          )}
        </div>
        <div className="mt-1 text-[11px] text-[#6E6C66]">from {majors.length} major{majors.length !== 1 ? "s" : ""}</div>
      </div>

      {/* Assignment counts */}
      <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] px-4 py-3.5">
        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#6E6C66]">
          Assignments
        </div>
        <div className="text-xl font-bold text-[#1E1E1C]">{majors.length}</div>
        <div className="mt-1 flex flex-wrap gap-x-2 text-[11px] text-[#6E6C66]">
          {minorCount > 0 && <span>{minorCount} minor{minorCount !== 1 ? "s" : ""}</span>}
          {formativeCount > 0 && <span>{formativeCount} formative{formativeCount !== 1 ? "s" : ""}</span>}
        </div>
      </div>

      {/* Distribution (majors only) */}
      <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] px-4 py-3.5">
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#6E6C66]">
          Distribution
        </div>
        <div className="flex flex-wrap gap-1">
          {Object.entries(dist)
            .sort((a, b) => {
              const sa = LETTER_TIERS[a[0]]?.score ?? 0;
              const sb = LETTER_TIERS[b[0]]?.score ?? 0;
              return sb - sa;
            })
            .map(([code, count]) => {
              const tier = LETTER_TIERS[code];
              return (
                <span
                  key={code}
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                  style={{
                    color: tier?.color ?? "#AEABA5",
                    background: tier?.bg ?? "rgba(174,171,165,0.12)",
                  }}
                >
                  {LETTER_DISPLAY[code] ?? code.toUpperCase()} x{count}
                </span>
              );
            })}
        </div>
      </div>

      {/* Late / Missing */}
      <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] px-4 py-3.5">
        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#6E6C66]">
          Flags
        </div>
        {lateCount + missingCount > 0 ? (
          <div className="flex items-center gap-2">
            {lateCount > 0 && (
              <span className="rounded-full bg-[#F0E4E4] px-2 py-0.5 text-[11px] font-bold text-[#804848]">
                {lateCount} late
              </span>
            )}
            {missingCount > 0 && (
              <span className="rounded-full bg-[#EEE6DA] px-2 py-0.5 text-[11px] font-bold text-[#6B5540]">
                {missingCount} missing
              </span>
            )}
          </div>
        ) : (
          <div className="text-xl font-bold text-[#1E1E1C]">0</div>
        )}
        <div className="mt-1 text-[11px] text-[#6E6C66]">issues</div>
      </div>
    </div>
  );
}
