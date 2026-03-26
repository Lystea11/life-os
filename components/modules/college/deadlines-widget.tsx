"use client";

import Link from "next/link";
import type { College, CollegeDeadline } from "@/types/college";
import { DEADLINE_TYPE_COLORS, DEADLINE_TYPE_LABELS, K } from "./constants";

function daysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function urgencyColor(days: number): string {
  if (days < 0) return K.red;
  if (days <= 7) return K.red;
  if (days <= 30) return K.amber;
  return K.green;
}

function urgencyBg(days: number): string {
  if (days < 0) return K.redBg;
  if (days <= 7) return K.redBg;
  if (days <= 30) return K.amberBg;
  return K.greenBg;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface Props {
  colleges: College[];
  deadlines: CollegeDeadline[];
}

export function DeadlinesWidget({ colleges, deadlines }: Props) {
  const nameMap: Record<string, string> = {};
  for (const c of colleges) nameMap[c.id] = c.name;

  const upcoming = deadlines
    .filter((d) => daysUntil(d.deadline_date) >= 0)
    .sort((a, b) => a.deadline_date.localeCompare(b.deadline_date))
    .slice(0, 8);

  return (
    <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] p-4 md:rounded-[14px] md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-[13px] font-bold tracking-tight text-[#1E1E1C]">
          Upcoming Deadlines
        </div>
        <Link
          href="/dashboard/college/deadlines"
          className="rounded-md px-2 py-1 text-[11px] font-semibold transition-colors hover:bg-[#ECEAE5]"
          style={{ color: K.indigo }}
        >
          View all →
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="mb-2 text-3xl opacity-30">📅</div>
          <div className="text-[13px] font-medium text-[#6E6C66]">
            No upcoming deadlines
          </div>
          <div className="mt-0.5 text-[11px] text-[#AEABA5]">
            Add deadlines from a college&apos;s detail page
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {upcoming.map((d, i) => {
            const days = daysUntil(d.deadline_date);
            const color = urgencyColor(days);
            const bg = urgencyBg(days);
            const typeColor = DEADLINE_TYPE_COLORS[d.type];

            return (
              <div
                key={d.id}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-[#ECEAE5]"
                style={{
                  borderBottom:
                    i < upcoming.length - 1
                      ? `1px solid ${K.border}`
                      : undefined,
                }}
              >
                {/* Urgency indicator */}
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold"
                  style={{ background: bg, color }}
                >
                  {days === 0 ? "!" : days}
                  {days !== 0 && (
                    <span className="text-[8px] font-medium">d</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[12px] font-semibold text-[#3C3B38]">
                      {nameMap[d.college_id] ?? "Unknown"}
                    </span>
                    <span
                      className="shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
                      style={{
                        background: `${typeColor}20`,
                        color: typeColor,
                      }}
                    >
                      {DEADLINE_TYPE_LABELS[d.type]}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#6E6C66]">
                    {formatDate(d.deadline_date)}
                    {d.notes && ` · ${d.notes}`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
