"use client";

import type { College } from "@/types/college";
import { K } from "./constants";

interface Props {
  college: College;
}

export function OxfordTab({ college }: Props) {
  const ox = college.metadata?.oxfordSpecific;

  if (!ox) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center text-[#6E6C66]">
        <div className="mb-3 text-4xl opacity-40">🎓</div>
        <div className="text-sm font-semibold text-[#3C3B38]">No Oxford-specific data</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="text-[13px] text-[#6E6C66]">
        Oxford gets its own tab because it&apos;s special 🎓
      </div>

      {/* Courses considered */}
      <div>
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">
          Courses Considered
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {ox.coursesConsidered.map((course) => (
            <div
              key={course}
              className="rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] p-4"
            >
              <div className="text-[14px] font-bold text-[#1E1E1C]">{course}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Required Tests */}
      <div>
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">
          Required Tests by Course
        </div>
        <div className="flex flex-col gap-2">
          {ox.requiredTests.map((test) => {
            const url = ox.resources[test.toLowerCase()];
            return (
              <div key={test} className="flex items-center justify-between rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] px-4 py-3">
                <div className="text-[13px] font-bold text-[#3C3B38]">{test}</div>
                {url && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[12px] font-semibold"
                    style={{ color: K.indigo }}
                  >
                    Practice &rarr;
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Score Requirements */}
      <div>
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">
          Test Score Requirements
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <RequirementCard label="SAT Minimum" value={`${ox.satMinimum}+`} />
          <RequirementCard label="ACT Minimum" value={`${ox.actMinimum}+`} />
          <RequirementCard label="AP Requirement" value={ox.apRequirement} />
        </div>
        <div className="mt-2 rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] px-3.5 py-2.5">
          <span className="text-[12px] font-semibold" style={{ color: K.red }}>
            No superscoring
          </span>
        </div>
      </div>

      {/* Resources */}
      <div>
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">
          Resources
        </div>
        <div className="flex flex-col gap-2">
          {Object.entries(ox.resources).map(([key, url]) => (
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] px-4 py-3 transition-colors hover:border-[#E4E2DC]"
            >
              <span className="text-[13px] font-medium text-[#3C3B38]">
                {key === "tsa" ? "TSA Practice" :
                 key === "mat" ? "MAT Practice" :
                 key === "ppe" ? "PPE Course Page" :
                 key === "ppeReadings" ? "PPE Readings (Google Drive)" :
                 key}
              </span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={K.indigo} strokeWidth="2" strokeLinecap="round">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function RequirementCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-[#ECEAE5] px-3.5 py-3">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6E6C66]">{label}</div>
      <div className="mt-0.5 text-[13px] font-bold text-[#1E1E1C]">{value}</div>
    </div>
  );
}
