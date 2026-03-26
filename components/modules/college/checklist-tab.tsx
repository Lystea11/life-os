"use client";

import type { CollegeRequirement } from "@/types/college";
import { K, DEFAULT_REQUIREMENTS } from "./constants";

interface Props {
  collegeId: string;
  requirements: CollegeRequirement[];
  onToggle: (id: string, completed: boolean) => void;
  onDelete: (id: string) => void;
  onSeedDefaults: (collegeId: string) => void;
}

export function ChecklistTab({ collegeId, requirements, onToggle, onDelete, onSeedDefaults }: Props) {
  const myReqs = requirements.filter((r) => r.college_id === collegeId);
  const completedCount = myReqs.filter((r) => r.completed).length;
  const total = myReqs.length || 7; // default to 7 for progress bar
  const progress = myReqs.length > 0 ? Math.round((completedCount / myReqs.length) * 100) : 0;

  if (myReqs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="text-4xl opacity-40">✅</div>
        <div className="text-sm font-semibold text-[#3C3B38]">No checklist items yet</div>
        <div className="text-[13px] text-[#6E6C66]">
          Set up the default application checklist for this college.
        </div>
        <button
          onClick={() => onSeedDefaults(collegeId)}
          className="rounded-lg px-4 py-2.5 text-[13px] font-bold text-white"
          style={{ background: K.indigo }}
        >
          Create Default Checklist
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Progress */}
      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <div className="text-[13px] font-bold text-[#1E1E1C]">
            {completedCount}/{myReqs.length} complete
          </div>
          <div className="text-[11px] font-semibold" style={{ color: progress === 100 ? K.green : K.muted }}>
            {progress}%
          </div>
        </div>
        <div className="h-2 rounded-full bg-[#ECEAE5]">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${progress}%`,
              background: progress === 100 ? K.green : K.indigo,
            }}
          />
        </div>
      </div>

      {/* Checklist */}
      <div className="flex flex-col gap-1">
        {myReqs.map((r) => (
          <div
            key={r.id}
            className="group flex items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-[#ECEAE5]"
          >
            <button
              onClick={() => onToggle(r.id, !r.completed)}
              className="flex items-center gap-3 min-w-0 flex-1"
            >
              <div
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-[1.5px] transition-colors"
                style={{
                  borderColor: r.completed ? K.green : K.border,
                  background: r.completed ? K.greenBg : "transparent",
                }}
              >
                {r.completed && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={K.green} strokeWidth="3" strokeLinecap="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </div>
              <span
                className="text-[13px] font-medium"
                style={{
                  color: r.completed ? K.muted : "#1E1E1C",
                  textDecoration: r.completed ? "line-through" : "none",
                }}
              >
                {r.requirement}
              </span>
            </button>
            <button
              onClick={() => onDelete(r.id)}
              className="shrink-0 rounded p-1 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[#ECEAE5]"
              title="Delete requirement"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={K.muted} strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
