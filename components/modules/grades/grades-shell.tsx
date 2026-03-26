"use client";

import { useState, useEffect, useCallback } from "react";
import {
  CLASS_IDS,
  CLASS_DISPLAY_NAMES,
  type AssignmentType,
  type ClassId,
  type EdsByAssignment,
  type GradeKind,
  type Strand,
} from "@/types/grades";
import { ClassSidebar } from "./class-sidebar";
import { ClassDetail } from "./class-detail";

interface GradeEntryRow {
  id: string;
  edsby_id: string;
  class_id: string;
  title: string;
  score: number;
  max_score: number;
  date: string;
  source: string;
  metadata: {
    strands: Strand[];
    gradedDate: string;
    dueDate?: string;
    isLate?: boolean;
    isMissing?: boolean;
    teacherComment?: string;
    overallLetterCode?: string;
    assignmentType?: AssignmentType;
    gradeKind?: GradeKind;
    typeRaw?: string;
    description?: string;
    summative?: boolean;
    scheme?: string;
    unitName?: string;
    unitId?: string;
    taskStatus?: number;
    nodesubtype?: number;
    standardCodes?: string[];
    courseTitle?: string;
    strandWeights?: Record<string, number>;
  };
}

/**
 * Detect assignment type for legacy data that doesn't have assignmentType stored.
 * Uses title text and strand letter codes as a last-resort heuristic.
 */
function inferAssignmentType(title: string, strands: Strand[], scheme?: string): AssignmentType {
  if (scheme === "gs_yesno") return "formative";
  const hasYesNoStrands = strands.some((s) => {
    const lc = s.letterCode.toLowerCase();
    return lc === "y" || lc === "n" || lc === "yes" || lc === "no";
  });
  if (hasYesNoStrands) return "formative";
  if (/\bminor\b/i.test(title)) return "minor";
  if (/\bmajor\b/i.test(title)) return "major";
  return "major";
}

/**
 * Convert a Supabase grade_entries row back into an EdsByAssignment.
 */
function rowToAssignment(row: GradeEntryRow): EdsByAssignment {
  const m = row.metadata;
  const strands = m?.strands ?? [];
  const assignmentType = m?.assignmentType ?? inferAssignmentType(row.title, strands, m?.scheme);
  return {
    id: row.edsby_id,
    classId: row.class_id,
    title: row.title,
    assignmentType,
    gradeKind: m?.gradeKind ?? "standards",
    gradedDate: m?.gradedDate ?? row.date,
    dueDate: m?.dueDate,
    isLate: m?.isLate ?? false,
    isMissing: m?.isMissing ?? false,
    strands,
    teacherComment: m?.teacherComment,
    overallLetterCode: m?.overallLetterCode,
    description: m?.description,
    typeRaw: m?.typeRaw,
    summative: m?.summative,
    scheme: m?.scheme,
    unitName: m?.unitName,
    unitId: m?.unitId,
    taskStatus: m?.taskStatus,
    nodesubtype: m?.nodesubtype,
    standardCodes: m?.standardCodes,
    courseTitle: m?.courseTitle,
    strandWeights: m?.strandWeights,
  };
}

export function GradesShell() {
  const [gradesByClass, setGradesByClass] = useState<Record<string, EdsByAssignment[]>>({});
  const [selectedClass, setSelectedClass] = useState<ClassId | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // ── Load from Supabase on mount ──
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/grades/entries");
        if (!res.ok) throw new Error("Failed to load grades");
        const rows: GradeEntryRow[] = await res.json();

        const map: Record<string, EdsByAssignment[]> = {};
        for (const id of CLASS_IDS) map[id] = [];

        for (const row of rows) {
          if (row.class_id && map[row.class_id]) {
            map[row.class_id].push(rowToAssignment(row));
          }
        }

        // Sort each class by graded date descending
        for (const id of CLASS_IDS) {
          map[id].sort((a, b) => b.gradedDate.localeCompare(a.gradedDate));
        }

        setGradesByClass(map);

        // Auto-select first class with data, or just the first class
        const withData = CLASS_IDS.find((id) => map[id].length > 0);
        setSelectedClass(withData ?? CLASS_IDS[0]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Sync handler ──
  const handleSync = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/grades/sync", { method: "POST" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Sync failed (${res.status})`);
      }
      const result = await res.json();
      setLastSyncedAt(result.syncedAt);

      // Reload from Supabase
      const reloadRes = await fetch("/api/grades/entries");
      if (reloadRes.ok) {
        const rows: GradeEntryRow[] = await reloadRes.json();
        const map: Record<string, EdsByAssignment[]> = {};
        for (const id of CLASS_IDS) map[id] = [];
        for (const row of rows) {
          if (row.class_id && map[row.class_id]) {
            map[row.class_id].push(rowToAssignment(row));
          }
        }
        for (const id of CLASS_IDS) {
          map[id].sort((a, b) => b.gradedDate.localeCompare(a.gradedDate));
        }
        setGradesByClass(map);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed");
    } finally {
      setSyncing(false);
    }
  }, []);

  // ── Loading state ──
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-sm text-[#6E6C66]">Loading grades…</div>
      </div>
    );
  }

  // ── Error state ──
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <div className="text-3xl">⚠️</div>
        <div className="text-sm font-semibold text-[#3C3B38]">Error</div>
        <div className="max-w-sm text-[13px] text-[#6E6C66]">{error}</div>
        <button
          onClick={() => { setError(null); handleSync(); }}
          className="mt-2 rounded-lg bg-[#5A7FA8] px-4 py-2 text-[13px] font-semibold text-white"
        >
          Try Syncing
        </button>
      </div>
    );
  }

  const handleClassSelect = (id: ClassId) => {
    setSelectedClass(id);
    setMobileShowDetail(true);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] overflow-hidden rounded-xl border border-[#E4E2DC]">
      {/* ── Mobile: toggle between sidebar and detail ── */}
      <div className="block w-full md:hidden">
        {!mobileShowDetail || !selectedClass ? (
          <div className="h-full">
            <ClassSidebar
              gradesByClass={gradesByClass}
              selectedClass={selectedClass}
              onSelect={handleClassSelect}
              lastSyncedAt={lastSyncedAt}
            />
          </div>
        ) : (
          <div className="flex h-full flex-col">
            <button
              onClick={() => setMobileShowDetail(false)}
              className="flex items-center gap-1 border-b border-[#E4E2DC] px-4 py-2.5 text-[12px] font-medium text-[#6E6C66] hover:text-[#1E1E1C]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              All Classes
            </button>
            <div className="flex-1 overflow-hidden">
              <ClassDetail
                classId={selectedClass}
                assignments={gradesByClass[selectedClass] ?? []}
                syncing={syncing}
                onSync={handleSync}
                lastSyncedAt={lastSyncedAt}
              />
            </div>
          </div>
        )}
      </div>

      {/* ── Desktop: side-by-side ── */}
      <div className="hidden h-full w-[280px] shrink-0 md:block">
        <ClassSidebar
          gradesByClass={gradesByClass}
          selectedClass={selectedClass}
          onSelect={(id) => setSelectedClass(id)}
          lastSyncedAt={lastSyncedAt}
        />
      </div>
      <div className="hidden h-full flex-1 md:block">
        {selectedClass ? (
          <ClassDetail
            classId={selectedClass}
            assignments={gradesByClass[selectedClass] ?? []}
            syncing={syncing}
            onSync={handleSync}
            lastSyncedAt={lastSyncedAt}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#6E6C66]">
            Select a class to view grades
          </div>
        )}
      </div>
    </div>
  );
}
