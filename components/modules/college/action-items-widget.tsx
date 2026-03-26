"use client";

import { useState } from "react";
import type { College, CollegeRequirement } from "@/types/college";
import { K } from "./constants";

interface Props {
  colleges: College[];
  requirements: CollegeRequirement[];
  onToggleRequirement: (id: string, completed: boolean) => void;
}

export function ActionItemsWidget({
  colleges,
  requirements,
  onToggleRequirement,
}: Props) {
  const [showAll, setShowAll] = useState(false);

  const nameMap: Record<string, string> = {};
  for (const c of colleges) nameMap[c.id] = c.name;

  const incomplete = requirements
    .filter((r) => !r.completed)
    .map((r) => ({ ...r, collegeName: nameMap[r.college_id] ?? "Unknown" }))
    .sort((a, b) => a.collegeName.localeCompare(b.collegeName));

  const MAX = 15;
  const visible = showAll ? incomplete : incomplete.slice(0, MAX);
  const hasMore = incomplete.length > MAX;

  // Group by college for visual grouping
  const grouped: Record<string, typeof incomplete> = {};
  for (const r of visible) {
    if (!grouped[r.collegeName]) grouped[r.collegeName] = [];
    grouped[r.collegeName].push(r);
  }

  return (
    <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] p-4 md:rounded-[14px] md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-[13px] font-bold tracking-tight text-[#1E1E1C]">
            Action Items
          </div>
          <div className="mt-0.5 text-[11px] text-[#6E6C66]">
            Incomplete requirements across all colleges
          </div>
        </div>
        {incomplete.length > 0 && (
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-bold"
            style={{ background: K.amberBg, color: K.amber }}
          >
            {incomplete.length} remaining
          </span>
        )}
      </div>

      {incomplete.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="mb-2 text-3xl opacity-30">✅</div>
          <div className="text-[14px] font-semibold text-[#3C3B38]">
            All caught up
          </div>
          <div className="mt-1 text-[12px] text-[#6E6C66]">
            No incomplete requirements across your colleges.
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {Object.entries(grouped).map(([collegeName, items]) => (
              <div key={collegeName}>
                <div className="mb-1.5 flex items-center gap-2 px-1">
                  <div
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: K.indigo }}
                  />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E6C66]">
                    {collegeName}
                  </span>
                  <span className="text-[10px] text-[#AEABA5]">
                    ({items.length})
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  {items.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => onToggleRequirement(r.id, true)}
                      className="group flex items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-[#ECEAE5]"
                    >
                      <div
                        className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border-[1.5px] transition-all group-hover:border-[#5A7FA8]/50 group-hover:bg-[#5A7FA8]/5"
                        style={{ borderColor: K.border }}
                      />
                      <span className="text-[12px] text-[#3C3B38] transition-colors group-hover:text-[#1E1E1C]">
                        {r.requirement}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {hasMore && (
            <button
              onClick={() => setShowAll((p) => !p)}
              className="mt-4 w-full rounded-lg border border-[#E4E2DC] py-2 text-center text-[12px] font-semibold transition-colors hover:border-[#E4E2DC] hover:text-[#3C3B38]"
              style={{ color: K.indigo }}
            >
              {showAll
                ? "Show less"
                : `Show all ${incomplete.length} items`}
            </button>
          )}
        </>
      )}
    </div>
  );
}
