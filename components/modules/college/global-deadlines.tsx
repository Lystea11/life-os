"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import type { College, CollegeDeadline } from "@/types/college";
import { K, DEADLINE_TYPE_LABELS, DEADLINE_TYPE_COLORS, COUNTRY_FLAGS } from "./constants";

interface DeadlineWithCollege extends CollegeDeadline {
  collegeName: string;
  country: string | null;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function daysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function urgencyColor(days: number): string {
  if (days < 0) return K.red;
  if (days <= 30) return K.amber;
  return K.green;
}

export function GlobalDeadlines() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [deadlines, setDeadlines] = useState<CollegeDeadline[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [cRes, dRes] = await Promise.all([
          fetch("/api/college/colleges"),
          fetch("/api/college/deadlines"),
        ]);
        if (cRes.ok) setColleges(await cRes.json());
        if (dRes.ok) setDeadlines(await dRes.json());
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const enriched = useMemo<DeadlineWithCollege[]>(() => {
    const nameMap = Object.fromEntries(colleges.map((c) => [c.id, c]));
    return deadlines
      .map((d) => ({
        ...d,
        collegeName: nameMap[d.college_id]?.name ?? "Unknown",
        country: nameMap[d.college_id]?.country ?? null,
      }))
      .sort((a, b) => a.deadline_date.localeCompare(b.deadline_date));
  }, [colleges, deadlines]);

  const overdue = enriched.filter((d) => daysUntil(d.deadline_date) < 0);
  const upcoming = enriched.filter((d) => daysUntil(d.deadline_date) >= 0);

  // Group upcoming by month
  const grouped = useMemo(() => {
    const map: Record<string, DeadlineWithCollege[]> = {};
    for (const d of upcoming) {
      const date = new Date(d.deadline_date);
      const key = `${date.getFullYear()}-${String(date.getMonth()).padStart(2, "0")}`;
      if (!map[key]) map[key] = [];
      map[key].push(d);
    }
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [upcoming]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-sm text-[#6E6C66]">Loading deadlines…</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[#1E1E1C]">All Deadlines</h1>
          <p className="mt-0.5 text-[13px] text-[#6E6C66]">
            {enriched.length} deadline{enriched.length !== 1 ? "s" : ""} across {colleges.length} colleges
          </p>
        </div>
        <Link
          href="/college"
          className="rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-4 py-2 text-[12px] font-semibold text-[#3C3B38] transition-colors hover:bg-[#ECEAE5]"
        >
          Back to Colleges
        </Link>
      </div>

      {/* Overdue banner */}
      {overdue.length > 0 && (
        <div
          className="rounded-xl border p-4"
          style={{ borderColor: "rgba(248,113,113,0.3)", background: K.redBg }}
        >
          <div className="mb-2 text-[12px] font-bold" style={{ color: K.red }}>
            ⚠ {overdue.length} Overdue Deadline{overdue.length !== 1 ? "s" : ""}
          </div>
          <div className="flex flex-col gap-1.5">
            {overdue.map((d) => {
              const flag = COUNTRY_FLAGS[d.country ?? ""] ?? "";
              const typeColor = DEADLINE_TYPE_COLORS[d.type];
              return (
                <div key={d.id} className="flex items-center justify-between text-[13px]">
                  <span className="text-[#3C3B38]">
                    {flag} {d.collegeName}
                    <span className="ml-2 text-[10px] font-bold" style={{ color: typeColor }}>
                      {DEADLINE_TYPE_LABELS[d.type]}
                    </span>
                  </span>
                  <span style={{ color: K.red }}>
                    {d.deadline_date} ({Math.abs(daysUntil(d.deadline_date))}d ago)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Monthly groups */}
      {grouped.length > 0 ? (
        grouped.map(([key, items]) => {
          const [year, monthStr] = key.split("-");
          const monthLabel = `${MONTHS[+monthStr]} ${year}`;
          return (
            <div key={key}>
              <div className="mb-3 text-[12px] font-bold uppercase tracking-wider text-[#6E6C66]">
                {monthLabel}
              </div>
              <div className="flex flex-col gap-2">
                {items.map((d) => {
                  const days = daysUntil(d.deadline_date);
                  const color = urgencyColor(days);
                  const typeColor = DEADLINE_TYPE_COLORS[d.type];
                  const flag = COUNTRY_FLAGS[d.country ?? ""] ?? "";

                  return (
                    <div
                      key={d.id}
                      className="flex items-center justify-between rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                          style={{ background: `${typeColor}20`, color: typeColor, border: `1px solid ${typeColor}40` }}
                        >
                          {DEADLINE_TYPE_LABELS[d.type]}
                        </span>
                        <div>
                          <div className="text-[13px] font-medium text-[#3C3B38]">
                            {flag} {d.collegeName}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#6E6C66]">
                            {d.deadline_date}
                            {d.notes ? ` — ${d.notes}` : ""}
                          </div>
                        </div>
                      </div>
                      <span className="text-[12px] font-bold" style={{ color }}>
                        {days === 0 ? "Today" : `${days}d`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })
      ) : (
        overdue.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center text-[#6E6C66]">
            <div className="mb-3 text-4xl opacity-40">📅</div>
            <div className="text-sm font-semibold text-[#3C3B38]">No deadlines yet</div>
            <div className="mt-1 text-[13px]">Add deadlines to individual colleges to see them here.</div>
          </div>
        )
      )}
    </div>
  );
}
