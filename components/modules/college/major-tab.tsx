"use client";

import type { College } from "@/types/college";
import { K } from "./constants";

interface Props {
  college: College;
}

export function MajorTab({ college }: Props) {
  const m = college.metadata;

  if (!m?.targetMajor) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center text-[#6E6C66]">
        <div className="mb-3 text-4xl opacity-40">🎓</div>
        <div className="text-sm font-semibold text-[#3C3B38]">No major information yet</div>
        <div className="mt-1 text-[13px]">Major data will appear once added.</div>
      </div>
    );
  }

  const score = m.majorDevelopmentScore;

  return (
    <div className="flex flex-col gap-6">
      {/* Major name */}
      <div>
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">Target Major</div>
        <h2 className="text-xl font-bold text-[#1E1E1C]">{m.targetMajor}</h2>
      </div>

      {/* Major Development Score */}
      {score !== null && score !== undefined && (
        <div className="rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] p-4">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">
            Major Development Score
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="h-3 w-3 rounded-full"
                  style={{
                    background: i < score ? K.indigo : "rgba(113,113,122,0.3)",
                  }}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-[#1E1E1C]">{score}/10</span>
          </div>
        </div>
      )}

      {/* Reasoning */}
      {m.majorReasoning && (
        <div>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">
            Why This Major
          </div>
          <div className="text-[14px] leading-relaxed text-[#3C3B38]">
            {m.majorReasoning}
          </div>
        </div>
      )}
    </div>
  );
}
