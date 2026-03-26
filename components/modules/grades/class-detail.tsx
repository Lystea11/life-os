"use client";

import type { ClassId, EdsByAssignment, SemesterDivider } from "@/types/grades";
import {
  CLASS_DISPLAY_NAMES,
  LETTER_TIERS,
  LETTER_DISPLAY,
  normalizeLetterCode,
  isSemesterEntry,
  isUpcoming,
  toSemesterDivider,
} from "@/types/grades";
import { PerformanceSummary } from "./performance-summary";
import { AssignmentCard } from "./assignment-card";

interface Props {
  classId: ClassId;
  assignments: EdsByAssignment[];
  syncing: boolean;
  onSync: () => void;
  lastSyncedAt: string | null;
}

type TimelineItem =
  | { type: "assignment"; data: EdsByAssignment }
  | { type: "divider"; data: SemesterDivider };

function getTimelineDate(item: TimelineItem): string {
  if (item.type === "assignment") {
    return item.data.gradedDate || item.data.dueDate || "";
  }
  return item.data.dueDate || "";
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

function SemesterDividerCard({ divider }: { divider: SemesterDivider }) {
  // Build strand summary text like "Reading: PH · Writing: P"
  const strandParts = divider.strands
    .map((s) => {
      const code = normalizeLetterCode(s.letterCode);
      const display = LETTER_DISPLAY[code] ?? code.toUpperCase();
      return `${s.label}: ${display}`;
    })
    .join(" · ");

  return (
    <div className="flex items-center gap-3 py-2">
      <div className="h-px flex-1 bg-[#E4E2DC]" />
      <div className="shrink-0 text-center">
        <div className="text-[11px] font-semibold text-[#6E6C66]">
          {divider.title}
        </div>
        {strandParts && (
          <div className="mt-0.5 flex flex-wrap justify-center gap-1.5">
            {divider.strands.map((s) => {
              const code = normalizeLetterCode(s.letterCode);
              const tier = LETTER_TIERS[code];
              return (
                <span
                  key={s.key}
                  className="text-[10px] font-bold"
                  style={{ color: tier?.color ?? "#AEABA5" }}
                >
                  {s.label}: {LETTER_DISPLAY[code] ?? code.toUpperCase()}
                </span>
              );
            })}
          </div>
        )}
      </div>
      <div className="h-px flex-1 bg-[#E4E2DC]" />
    </div>
  );
}

export function ClassDetail({ classId, assignments, syncing, onSync, lastSyncedAt }: Props) {
  const name = CLASS_DISPLAY_NAMES[classId];

  // Empty state
  if (!assignments.length) {
    return (
      <div className="flex h-full flex-col">
        <Header name={name} syncing={syncing} onSync={onSync} lastSyncedAt={lastSyncedAt} />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <div className="text-4xl opacity-40">📚</div>
          <div className="text-sm font-semibold text-[#3C3B38]">No data yet</div>
          <div className="text-[13px] text-[#6E6C66]">
            Sync Edsby to load assignments for {name}.
          </div>
          <button
            onClick={onSync}
            disabled={syncing}
            className="mt-2 rounded-lg bg-[#5A7FA8] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#4A6F98] disabled:opacity-50"
          >
            {syncing ? "Syncing…" : "Sync Now"}
          </button>
        </div>
      </div>
    );
  }

  // Partition assignments
  const semesterEntries = assignments.filter(isSemesterEntry);
  const regularAssignments = assignments.filter((a) => !isSemesterEntry(a));

  const upcoming = regularAssignments.filter(isUpcoming);
  const graded = regularAssignments.filter((a) => !isUpcoming(a));

  const majors = graded.filter((a) => a.assignmentType === "major");
  const minors = graded.filter((a) => a.assignmentType === "minor");
  const formatives = graded.filter((a) => a.assignmentType === "formative");

  // Build major timeline with semester dividers interleaved
  const semesterDividers = semesterEntries.map(toSemesterDivider);
  const timelineItems: TimelineItem[] = [
    ...majors.map((a): TimelineItem => ({ type: "assignment", data: a })),
    ...semesterDividers.map((d): TimelineItem => ({ type: "divider", data: d })),
  ];

  // Sort by date descending (newest first)
  timelineItems.sort((a, b) => {
    const da = getTimelineDate(a);
    const db = getTimelineDate(b);
    return db.localeCompare(da);
  });

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <Header name={name} syncing={syncing} onSync={onSync} lastSyncedAt={lastSyncedAt} />

      <div className="flex-1 overflow-y-auto px-5 py-4 md:px-6">
        {/* Performance summary */}
        <PerformanceSummary assignments={regularAssignments} />

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <div className="mt-5">
            <div className="mb-3 flex items-baseline gap-2 text-xs font-semibold uppercase tracking-wider text-[#6E6C66]">
              <span>Upcoming ({upcoming.length})</span>
              <span className="text-[10px] normal-case tracking-normal font-normal text-[#AEABA5]">Future, ungraded</span>
            </div>
            <div className="flex flex-col gap-2">
              {upcoming
                .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
                .map((a) => (
                  <AssignmentCard key={`${a.classId}-${a.id}`} assignment={a} />
                ))}
            </div>
          </div>
        )}

        {/* Majors with semester dividers */}
        {timelineItems.length > 0 && (
          <div className="mt-5">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#6E6C66]">
              Majors ({majors.length})
            </div>
            <div className="flex flex-col gap-2">
              {timelineItems.map((item) => {
                if (item.type === "divider") {
                  return (
                    <SemesterDividerCard
                      key={`divider-${item.data.id}`}
                      divider={item.data}
                    />
                  );
                }
                return (
                  <AssignmentCard
                    key={`${item.data.classId}-${item.data.id}`}
                    assignment={item.data}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Minor assignments */}
        {minors.length > 0 && (
          <div className="mt-5">
            <div className="mb-3 flex items-baseline gap-2 text-xs font-semibold uppercase tracking-wider text-[#6E6C66]">
              <span>Minors ({minors.length})</span>
              <span className="text-[10px] normal-case tracking-normal font-normal text-[#AEABA5]">Feedback only</span>
            </div>
            <div className="flex flex-col gap-2">
              {minors.map((a) => (
                <AssignmentCard key={`${a.classId}-${a.id}`} assignment={a} />
              ))}
            </div>
          </div>
        )}

        {/* Formative assignments */}
        {formatives.length > 0 && (
          <div className="mt-5">
            <div className="mb-3 flex items-baseline gap-2 text-xs font-semibold uppercase tracking-wider text-[#6E6C66]">
              <span>Formatives ({formatives.length})</span>
              <span className="text-[10px] normal-case tracking-normal font-normal text-[#AEABA5]">Does not count toward grade</span>
            </div>
            <div className="flex flex-col gap-2">
              {formatives.map((a) => (
                <AssignmentCard key={`${a.classId}-${a.id}`} assignment={a} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Header({
  name,
  syncing,
  onSync,
  lastSyncedAt,
}: {
  name: string;
  syncing: boolean;
  onSync: () => void;
  lastSyncedAt: string | null;
}) {
  return (
    <div className="flex items-center justify-between border-b border-[#E4E2DC] px-5 py-3.5 md:px-6">
      <div>
        <h2 className="text-lg font-bold text-[#1E1E1C]">{name}</h2>
        {lastSyncedAt && (
          <div className="mt-0.5 text-[10px] text-[#6E6C66]">
            Last synced {formatTimeAgo(lastSyncedAt)}
          </div>
        )}
      </div>
      <button
        onClick={onSync}
        disabled={syncing}
        className="flex items-center gap-1.5 rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] px-3 py-2 text-[12px] font-semibold text-[#3C3B38] transition-colors hover:bg-[#E4E2DC] disabled:opacity-50"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={syncing ? "animate-spin" : ""}
        >
          <path d="M23 4v6h-6" />
          <path d="M1 20v-6h6" />
          <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
        </svg>
        {syncing ? "Syncing…" : "Sync Edsby"}
      </button>
    </div>
  );
}
