"use client";

import { useState, useMemo } from "react";
import type { InSchoolEntry } from "@/types/tests";
import { T, SUBJECT_COLORS } from "./constants";

interface Props {
  entries: InSchoolEntry[];
  loading: boolean;
  onSync: () => void;
}

interface SubjectGroup {
  subject: string;
  entries: InSchoolEntry[];
  average: number;
  color: string;
}

export function InSchoolTab({ entries, loading, onSync }: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const groups = useMemo<SubjectGroup[]>(() => {
    const map: Record<string, InSchoolEntry[]> = {};
    for (const e of entries) {
      if (!map[e.subject]) map[e.subject] = [];
      map[e.subject].push(e);
    }
    return Object.entries(map)
      .map(([subject, items]) => ({
        subject,
        entries: items,
        average: Math.round(items.reduce((s, e) => s + e.percentage, 0) / items.length),
        color: SUBJECT_COLORS[subject] ?? T.teal,
      }))
      .sort((a, b) => a.subject.localeCompare(b.subject));
  }, [entries]);

  const toggle = (subject: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(subject)) next.delete(subject);
      else next.add(subject);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-0">
        <div>
          <h2 className="text-[15px] font-bold text-[#1E1E1C] md:text-lg">In-School Tests</h2>
          <p className="mt-0.5 text-[13px] text-[#6E6C66]">Tests synced from Edsby or added manually</p>
        </div>
        <button
          onClick={onSync}
          disabled={loading}
          className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-bold text-white transition-opacity"
          style={{ background: T.teal, opacity: loading ? 0.6 : 1 }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
            <path d="M23 4v6h-6" /><path d="M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
          </svg>
          {loading ? "Syncing…" : "Sync from Edsby"}
        </button>
      </div>

      {/* Subject groups */}
      {groups.length > 0 ? (
        <div className="flex flex-col gap-3">
          {groups.map((g) => {
            const isOpen = expanded.has(g.subject);
            return (
              <div
                key={g.subject}
                className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] overflow-hidden"
              >
                {/* Group header */}
                <button
                  onClick={() => toggle(g.subject)}
                  className="flex w-full items-center justify-between px-4 py-3.5 md:px-5 md:py-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ background: g.color }}
                    />
                    <span className="text-[13px] font-bold text-[#1E1E1C]">{g.subject}</span>
                    <span className="text-[11px] text-[#6E6C66]">{g.entries.length} tests</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className="text-[13px] font-bold"
                      style={{
                        color: g.average >= 80 ? T.green : g.average >= 60 ? T.amber : T.red,
                      }}
                    >
                      {g.average}%
                    </span>
                    <svg
                      width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke={T.muted} strokeWidth="2" strokeLinecap="round"
                      style={{
                        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s",
                      }}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </div>
                </button>

                {/* Expanded entries */}
                {isOpen && (
                  <div className="border-t border-[#E4E2DC]">
                    {g.entries.map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center justify-between border-b border-[#ECEAE5] px-4 py-2.5 last:border-b-0 md:px-5"
                      >
                        <div>
                          <div className="text-[13px] font-medium text-[#3C3B38]">{e.title}</div>
                          <div className="mt-0.5 text-[11px] text-[#6E6C66]">{e.date}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[12px] text-[#6E6C66]">
                            {e.score}/{e.max_score}
                          </span>
                          <span
                            className="min-w-[40px] text-right text-[13px] font-bold"
                            style={{
                              color: e.percentage >= 80 ? T.green : e.percentage >= 60 ? T.amber : T.red,
                            }}
                          >
                            {e.percentage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E4E2DC] py-16 text-center">
          <div className="mb-3 text-4xl opacity-40">🏫</div>
          <div className="mb-1.5 text-sm font-semibold text-[#3C3B38]">No in-school tests yet</div>
          <div className="text-[13px] text-[#6E6C66]">
            Sync from Edsby to pull in your school test results.
          </div>
        </div>
      )}
    </div>
  );
}
