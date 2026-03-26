"use client";

import {
  CLASS_IDS,
  CLASS_DISPLAY_NAMES,
  computeAFGrade,
  type ClassId,
  type EdsByAssignment,
} from "@/types/grades";

interface Props {
  gradesByClass: Record<string, EdsByAssignment[]>;
  selectedClass: ClassId | null;
  onSelect: (id: ClassId) => void;
  lastSyncedAt: string | null;
}

function formatTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function ClassSidebar({ gradesByClass, selectedClass, onSelect, lastSyncedAt }: Props) {
  return (
    <div className="flex h-full flex-col border-r border-[#E4E2DC] bg-[#FAFAF8]">
      {/* Header */}
      <div className="border-b border-[#E4E2DC] px-4 py-3.5">
        <h2 className="text-sm font-bold text-[#1E1E1C]">Classes</h2>
        {lastSyncedAt && (
          <div className="mt-0.5 text-[10px] text-[#6E6C66]">
            Synced {formatTimeAgo(lastSyncedAt)}
          </div>
        )}
      </div>

      {/* Class list */}
      <nav className="flex-1 overflow-y-auto p-2">
        {CLASS_IDS.map((id) => {
          const assignments = gradesByClass[id] ?? [];
          const active = selectedClass === id;
          const afGrade = computeAFGrade(assignments);
          const majorCount = assignments.filter((a) => a.assignmentType === "major").length;

          return (
            <button
              key={id}
              onClick={() => onSelect(id)}
              className="mb-0.5 flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors"
              style={{
                background: active ? "rgba(90,127,168,0.1)" : "transparent",
              }}
            >
              {/* A-F letter grade badge */}
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold"
                style={{
                  background: afGrade?.bg ?? "rgba(174,171,165,0.2)",
                  color: afGrade?.color ?? "#AEABA5",
                }}
              >
                {afGrade?.letter ?? "–"}
              </div>

              <div className="min-w-0 flex-1">
                <div
                  className="truncate text-[13px] font-semibold"
                  style={{ color: active ? "#1E1E1C" : "#6E6C66" }}
                >
                  {CLASS_DISPLAY_NAMES[id]}
                </div>
                <div className="mt-0.5 text-[10px] text-[#AEABA5]">
                  {majorCount} major{majorCount !== 1 ? "s" : ""}
                  {assignments.length > majorCount && (
                    <span> · {assignments.length - majorCount} other</span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
