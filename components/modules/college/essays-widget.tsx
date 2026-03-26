"use client";

import type { CollegeEssay, EssayStatus } from "@/types/college";
import { ESSAY_STATUS_CONFIG, K } from "./constants";

const STATUS_ORDER: EssayStatus[] = [
  "done",
  "reviewing",
  "drafting",
  "not_started",
];

interface Props {
  essays: CollegeEssay[];
}

export function EssaysWidget({ essays }: Props) {
  const total = essays.length;
  const counts: Record<EssayStatus, number> = {
    not_started: 0,
    drafting: 0,
    reviewing: 0,
    done: 0,
  };
  for (const e of essays) {
    if (counts[e.status] !== undefined) counts[e.status]++;
  }

  const donePercent = total > 0 ? Math.round((counts.done / total) * 100) : 0;

  return (
    <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] p-4 md:rounded-[14px] md:p-6">
      <div className="mb-4 text-[13px] font-bold tracking-tight text-[#1E1E1C]">
        Essay Progress
      </div>

      {total === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="mb-2 text-3xl opacity-30">✍️</div>
          <div className="text-[13px] font-medium text-[#6E6C66]">
            No essays tracked yet
          </div>
          <div className="mt-0.5 text-[11px] text-[#AEABA5]">
            Add essays from a college&apos;s detail page
          </div>
        </div>
      ) : (
        <>
          {/* Big number */}
          <div className="mb-4">
            <span className="font-display text-[36px] font-bold leading-none text-[#1E1E1C]">
              {donePercent}%
            </span>
            <span className="ml-2 text-[13px] font-medium text-[#6E6C66]">
              complete
            </span>
          </div>

          {/* Segmented bar */}
          <div className="mb-5 flex h-3 gap-0.5 overflow-hidden rounded-full">
            {STATUS_ORDER.map((status) => {
              const pct = (counts[status] / total) * 100;
              if (pct === 0) return null;
              const cfg = ESSAY_STATUS_CONFIG[status];
              return (
                <div
                  key={status}
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, background: cfg.color }}
                />
              );
            })}
            {/* Background for remaining */}
            {total > 0 && counts.not_started === total && (
              <div className="h-full w-full rounded-full bg-[#ECEAE5]" />
            )}
          </div>

          {/* Legend grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
            {STATUS_ORDER.map((status) => {
              const cfg = ESSAY_STATUS_CONFIG[status];
              return (
                <div key={status} className="flex items-center gap-2.5">
                  <div
                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ background: cfg.color }}
                  />
                  <span className="text-[12px] text-[#6E6C66]">{cfg.label}</span>
                  <span className="ml-auto font-display text-[13px] font-bold text-[#3C3B38]">
                    {counts[status]}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
