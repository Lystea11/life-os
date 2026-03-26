"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LineChart, Line, ResponsiveContainer,
} from "recharts";
import { useIsMobile } from "@/components/modules/finance/hooks";

/* ─── Types ──────────────────────────────────────────────────────────────── */

export interface FinanceSummary {
  netBalance: number;
  totalIncome: number;
  totalExpenses: number;
  topCategory: { name: string; amount: number } | null;
  last7Days: { date: string; amount: number }[];
}

export interface GradesSummary {
  classes: {
    classId: string;
    displayName: string;
    letterGrade: string | null;
    health: "good" | "warning" | "poor";
    lastSynced: string | null;
  }[];
}

export interface TestsSummary {
  nextGoal: {
    testName: string;
    targetScore: number;
    bestScore: number | null;
    targetDate: string;
    daysRemaining: number;
  } | null;
  recentScore: {
    testName: string;
    score: number;
    maxScore: number;
    date: string;
  } | null;
}

export interface CollegeSummary {
  statusCounts: Record<string, number>;
  nextDeadline: {
    collegeName: string;
    type: string;
    date: string;
    daysRemaining: number;
  } | null;
  totalColleges: number;
  essayProgress: { done: number; total: number };
}

export interface ScheduleToday {
  events: {
    title: string;
    startTime: string;
    endTime: string;
    allDay: boolean;
    color: string | null;
    source: "notion" | "manual" | "google";
  }[];
  recurringClasses: {
    subjectName: string;
    startTime: string;
    endTime: string;
    room: string | null;
  }[];
  upcoming: {
    title: string;
    startTime: string;
    endTime: string;
    allDay: boolean;
    color: string | null;
    source: string;
  }[];
}

/* ─── Color Tokens ───────────────────────────────────────────────────────── */

const ACCENTS = {
  coral:  "#8C7355",
  blue:   "#5A7FA8",
  teal:   "#4A7C6F",
  indigo: "#5A7FA8",
  zinc:   "#6E6C66",
  green:  "#4A7C6F",
  red:    "#A06060",
  amber:  "#8C7355",
};

const TIER_PILL: Record<string, { color: string; bg: string }> = {
  Safety:        { color: "#376058", bg: "#E2EFEC" },
  Target:        { color: "#3D5F80", bg: "#E0E9F3" },
  Reach:         { color: "#6B5540", bg: "#EEE6DA" },
  "Super reach": { color: "#804848", bg: "#F0E4E4" },
};

const HEALTH_COLORS: Record<string, string> = {
  good: "#4A7C6F",
  warning: "#8C7355",
  poor: "#A06060",
};

/* ─── Shared Helpers ─────────────────────────────────────────────────────── */

function fmtCurrency(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

function WidgetCard({
  accent,
  children,
  className,
}: {
  accent: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] p-5 transition-colors hover:border-[#AEABA5] ${className ?? ""}`}
      style={{ borderLeft: `3px solid ${accent}` }}
    >
      {children}
    </div>
  );
}

function WidgetHeader({
  label,
  href,
  accent,
  badge,
}: {
  label: string;
  href: string;
  accent: string;
  badge?: string;
}) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="h-2 w-2 rounded-full" style={{ background: accent }} />
        <span className="text-sm font-medium uppercase tracking-wide text-[#6E6C66]">{label}</span>
        {badge && (
          <span className="rounded-full bg-[#ECEAE5] px-2 py-0.5 text-[9px] font-semibold text-[#6E6C66]">
            {badge}
          </span>
        )}
      </div>
      <Link href={href} className="text-[#6E6C66] transition-colors hover:text-[#3C3B38]">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
          <path d="M7 17l9.2-9.2M17 17V7.8H7.8" />
        </svg>
      </Link>
    </div>
  );
}

function WidgetEmpty({ message }: { message: string }) {
  return (
    <div className="py-6 text-center text-[13px] text-[#6E6C66]">{message}</div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#6E6C66]">{label}</div>
      <div className="mt-0.5 text-[13px] font-semibold text-[#3C3B38]">{value}</div>
    </div>
  );
}

/* ─── ① Finance Widget ───────────────────────────────────────────────────── */

export function FinanceWidget({ data }: { data: FinanceSummary | null }) {
  const m = useIsMobile();

  if (!data) return <WidgetError accent={ACCENTS.coral} label="Finance" href="/finance" />;

  const balColor = data.netBalance >= 0 ? ACCENTS.green : ACCENTS.red;

  return (
    <WidgetCard accent={ACCENTS.coral}>
      <WidgetHeader label="Finance" href="/finance" accent={ACCENTS.coral} />
      <div className="text-2xl font-semibold" style={{ color: balColor }}>
        {data.netBalance >= 0 ? "+" : ""}{fmtCurrency(data.netBalance)}
      </div>
      <div className="mt-0.5 text-sm text-[#6E6C66]">Net this month</div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <MiniStat label="Income" value={fmtCurrency(data.totalIncome)} />
        <MiniStat label="Expenses" value={fmtCurrency(data.totalExpenses)} />
        <MiniStat label="Top Cat." value={data.topCategory?.name ?? "—"} />
      </div>

      {/* Sparkline — hidden on mobile */}
      {!m && data.last7Days.length > 1 && (
        <div className="mt-4 h-[48px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.last7Days}>
              <Line
                type="monotone"
                dataKey="amount"
                stroke={ACCENTS.coral}
                strokeWidth={1.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </WidgetCard>
  );
}

/* ─── ② Grades Widget ────────────────────────────────────────────────────── */

export function GradesWidget({
  data,
  onSync,
}: {
  data: GradesSummary | null;
  onSync: () => void;
}) {
  if (!data) return <WidgetError accent={ACCENTS.blue} label="Grades" href="/grades" />;

  const hasData = data.classes.some((c) => c.letterGrade);

  return (
    <WidgetCard accent={ACCENTS.blue}>
      <WidgetHeader label="Grades" href="/grades" accent={ACCENTS.blue} />
      {hasData ? (
        <div className="flex flex-col gap-1.5">
          {data.classes.map((c) => (
            <div key={c.classId} className="flex items-center gap-2.5">
              <div
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: HEALTH_COLORS[c.health] }}
              />
              <span className="min-w-0 flex-1 truncate text-[13px] text-[#3C3B38]">
                {c.displayName}
              </span>
              <span className="text-[13px] font-semibold text-[#1E1E1C]">
                {c.letterGrade ?? "—"}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-4">
          <div className="text-[13px] text-[#6E6C66]">No grades synced yet</div>
          <button
            onClick={onSync}
            className="rounded-lg px-4 py-2 text-[12px] font-bold text-white"
            style={{ background: ACCENTS.blue }}
          >
            Sync Edsby
          </button>
        </div>
      )}
    </WidgetCard>
  );
}

/* ─── ③ Schedule Widget ──────────────────────────────────────────────────── */

export function ScheduleWidget({ data }: { data: ScheduleToday | null }) {
  const m = useIsMobile();

  if (!data) return <WidgetError accent="#6E6C66" label="Today" href="/schedule" />;

  const allItems = [
    ...data.events.map((e) => ({
      title: e.title,
      time: e.allDay ? "All day" : `${fmtTime(e.startTime)} – ${fmtTime(e.endTime)}`,
      sort: e.allDay ? "00:00" : e.startTime,
      color: e.color,
    })),
    ...data.recurringClasses.map((c) => ({
      title: `${c.subjectName}${c.room ? ` (${c.room})` : ""}`,
      time: `${c.startTime.slice(0, 5)} – ${c.endTime.slice(0, 5)}`,
      sort: c.startTime,
      color: null as string | null,
    })),
  ].sort((a, b) => a.sort.localeCompare(b.sort));

  const hasToday = allItems.length > 0;
  const displayItems = m ? allItems.slice(0, 3) : allItems;

  // Group upcoming events by local date when today is empty
  const upcomingByDay = !hasToday && data.upcoming?.length
    ? data.upcoming.reduce<Record<string, typeof data.upcoming>>((acc, ev) => {
        const localDate = localDateStr(ev.startTime);
        (acc[localDate] ??= []).push(ev);
        return acc;
      }, {})
    : null;

  return (
    <WidgetCard accent="#6E6C66" className="flex flex-col">
      <WidgetHeader
        label={hasToday ? "Today" : "This week"}
        href="/schedule"
        accent="#6E6C66"
      />
      <div className="flex flex-1 flex-col justify-center">
        {hasToday ? (
          <div className="flex flex-col gap-2.5">
            {displayItems.map((item, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ background: item.color ?? "#6E6C66" }}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] text-[#3C3B38]">{item.title}</div>
                  <div className="text-[11px] text-[#6E6C66]">{item.time}</div>
                </div>
              </div>
            ))}
            {m && allItems.length > 3 && (
              <div className="text-[11px] text-[#6E6C66]">+{allItems.length - 3} more</div>
            )}
          </div>
        ) : upcomingByDay ? (
          <div className="flex flex-col gap-3">
            <div className="text-[11px] text-[#6E6C66]">Nothing today — coming up:</div>
            {Object.entries(upcomingByDay)
              .slice(0, m ? 3 : 7)
              .map(([date, evs]) => (
                <div key={date}>
                  <div className="mb-1 text-[11px] font-semibold text-[#6E6C66]">
                    {fmtDayLabel(date)}
                  </div>
                  {evs.slice(0, 3).map((ev, i) => (
                    <div key={i} className="flex items-center gap-2 pl-1">
                      <div
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: ev.color ?? "#6E6C66" }}
                      />
                      <span className="min-w-0 flex-1 truncate text-[12px] text-[#3C3B38]">
                        {ev.title}
                      </span>
                      <span className="shrink-0 text-[10px] text-[#6E6C66]">
                        {ev.allDay ? "All day" : fmtTime(ev.startTime)}
                      </span>
                    </div>
                  ))}
                  {evs.length > 3 && (
                    <div className="pl-4 text-[10px] text-[#6E6C66]">+{evs.length - 3} more</div>
                  )}
                </div>
              ))}
          </div>
        ) : (
          <WidgetEmpty message="No events this week" />
        )}
      </div>
    </WidgetCard>
  );
}

function fmtTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  } catch {
    return iso.slice(11, 16);
  }
}

/** Returns YYYY-MM-DD in the browser's local timezone */
function localDateStr(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fmtDayLabel(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00"); // noon to avoid timezone edge cases
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";

  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/* ─── ④ Tests Widget ─────────────────────────────────────────────────────── */

export function TestsWidget({ data }: { data: TestsSummary | null }) {
  if (!data) return <WidgetError accent={ACCENTS.teal} label="Tests" href="/tests" />;

  const goal = data.nextGoal;
  const recent = data.recentScore;

  if (!goal && !recent) {
    return (
      <WidgetCard accent={ACCENTS.teal}>
        <WidgetHeader label="Tests" href="/tests" accent={ACCENTS.teal} />
        <WidgetEmpty message="No test goals set" />
      </WidgetCard>
    );
  }

  const progress = goal && goal.bestScore !== null
    ? Math.min((goal.bestScore / goal.targetScore) * 100, 100)
    : 0;

  return (
    <WidgetCard accent={ACCENTS.teal}>
      <WidgetHeader label="Tests" href="/tests" accent={ACCENTS.teal} />

      {goal && (
        <div className="mb-3">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] font-semibold text-[#1E1E1C]">{goal.testName}</span>
            <span className="text-[11px] text-[#6E6C66]">
              {goal.daysRemaining}d away
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[#6E6C66]">
            Target: {goal.targetScore} by {goal.targetDate}
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-[#ECEAE5]">
            <div
              className="h-full rounded-full"
              style={{ width: `${progress}%`, background: ACCENTS.teal }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-[#6E6C66]">
            <span>Best: {goal.bestScore ?? "—"}</span>
            <span>Target: {goal.targetScore}</span>
          </div>
        </div>
      )}

      {recent && (
        <div className="rounded-lg bg-[#ECEAE5] px-3 py-2.5">
          <div className="text-[11px] text-[#6E6C66]">Last score</div>
          <div className="mt-0.5 text-[13px] text-[#3C3B38]">
            {recent.testName} — <span className="font-semibold text-[#1E1E1C]">{recent.score}/{recent.maxScore}</span>
            <span className="ml-1.5 text-[11px] text-[#6E6C66]">on {recent.date}</span>
          </div>
        </div>
      )}
    </WidgetCard>
  );
}

/* ─── ⑤ College Widget ───────────────────────────────────────────────────── */

export function CollegeWidget({ data }: { data: CollegeSummary | null }) {
  if (!data) return <WidgetError accent={ACCENTS.indigo} label="College" href="/college" />;

  const essayPct = data.essayProgress.total > 0
    ? Math.round((data.essayProgress.done / data.essayProgress.total) * 100)
    : 0;

  const dl = data.nextDeadline;
  const dlColor = dl
    ? dl.daysRemaining < 0 ? ACCENTS.red
      : dl.daysRemaining <= 30 ? ACCENTS.amber
      : ACCENTS.green
    : ACCENTS.zinc;

  return (
    <WidgetCard accent={ACCENTS.indigo}>
      <WidgetHeader label="College" href="/college" accent={ACCENTS.indigo} />

      {/* Essay progress */}
      {data.essayProgress.total > 0 && (
        <div className="mb-3">
          <div className="mb-1 flex justify-between text-[11px] text-[#6E6C66]">
            <span>Essays</span>
            <span>{data.essayProgress.done}/{data.essayProgress.total} done</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#ECEAE5]">
            <div
              className="h-full rounded-full"
              style={{ width: `${essayPct}%`, background: ACCENTS.indigo }}
            />
          </div>
        </div>
      )}

      {/* Tier pill counts */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {Object.entries(data.statusCounts).map(([tier, count]) => {
          const style = TIER_PILL[tier];
          if (!style) return null;
          return (
            <span
              key={tier}
              className="rounded-full px-2 py-0.5 text-[10px] font-bold"
              style={{ background: style.bg, color: style.color }}
            >
              {count} {tier}
            </span>
          );
        })}
      </div>

      {/* Next deadline */}
      {dl ? (
        <div className="rounded-lg bg-[#ECEAE5] px-3 py-2.5">
          <div className="text-[11px] text-[#6E6C66]">Next deadline</div>
          <div className="mt-0.5 flex items-center justify-between">
            <span className="text-[13px] text-[#3C3B38]">
              {dl.collegeName} <span className="text-[10px] font-bold uppercase text-[#6E6C66]">{dl.type}</span>
            </span>
            <span className="text-[12px] font-bold" style={{ color: dlColor }}>
              {dl.daysRemaining < 0 ? `${Math.abs(dl.daysRemaining)}d overdue` : dl.daysRemaining === 0 ? "Today" : `${dl.daysRemaining}d`}
            </span>
          </div>
        </div>
      ) : (
        <div className="text-[12px] text-[#6E6C66]">{data.totalColleges} colleges tracked</div>
      )}
    </WidgetCard>
  );
}

/* ─── ⑥ Quick Actions ────────────────────────────────────────────────────── */

export function QuickActionsWidget({ onSyncCalendar }: { onSyncCalendar?: () => void }) {
  const router = useRouter();
  const m = useIsMobile();
  const [syncing, setSyncing] = useState<"grades" | "calendar" | null>(null);
  const [synced, setSynced] = useState<"grades" | "calendar" | null>(null);

  const syncGrades = useCallback(async () => {
    setSyncing("grades");
    try {
      await fetch("/api/grades/sync", { method: "POST" });
      setSynced("grades");
      setTimeout(() => setSynced(null), 2000);
    } finally {
      setSyncing(null);
    }
  }, []);

  const syncCalendar = useCallback(async () => {
    setSyncing("calendar");
    try {
      const res = await fetch("/api/schedule/google-sync", { method: "POST" });
      if (res.ok) {
        setSynced("calendar");
        onSyncCalendar?.();
        setTimeout(() => setSynced(null), 2000);
      }
    } finally {
      setSyncing(null);
    }
  }, [onSyncCalendar]);

  return (
    <WidgetCard accent="#AEABA5">
      <div className="mb-4 text-sm font-medium uppercase tracking-wide text-[#6E6C66]">
        Quick Actions
      </div>
      <div className={m ? "flex flex-col gap-2" : "grid grid-cols-2 gap-2"}>
        <ActionButton
          label="Add Transaction"
          icon={<PlusIcon color={ACCENTS.coral} />}
          onClick={() => router.push("/finance?action=add")}
        />
        <ActionButton
          label={syncing === "grades" ? "Syncing…" : synced === "grades" ? "Synced!" : "Sync Grades"}
          icon={<SyncIcon color={ACCENTS.blue} spinning={syncing === "grades"} />}
          onClick={syncGrades}
          disabled={syncing === "grades"}
        />
        <ActionButton
          label={syncing === "calendar" ? "Syncing…" : synced === "calendar" ? "Synced!" : "Sync Calendar"}
          icon={<SyncIcon color={ACCENTS.zinc} spinning={syncing === "calendar"} />}
          onClick={syncCalendar}
          disabled={syncing === "calendar"}
        />
        <ActionButton
          label="View Deadlines"
          icon={<ArrowIcon color={ACCENTS.indigo} />}
          onClick={() => router.push("/college/deadlines")}
        />
      </div>
    </WidgetCard>
  );
}

function ActionButton({
  label,
  icon,
  onClick,
  disabled,
  title,
}: {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="flex items-center gap-2 rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] px-3.5 py-2.5 text-[12px] font-semibold text-[#3C3B38] transition-colors hover:border-[#AEABA5] hover:text-[#1E1E1C] disabled:cursor-not-allowed disabled:opacity-40"
    >
      {icon}
      {label}
    </button>
  );
}

/* ─── Error fallback ─────────────────────────────────────────────────────── */

function WidgetError({ accent, label, href }: { accent: string; label: string; href: string }) {
  return (
    <WidgetCard accent={accent}>
      <WidgetHeader label={label} href={href} accent={accent} />
      <div className="flex flex-col items-center gap-2 py-4">
        <div className="text-[13px] text-[#6E6C66]">Failed to load</div>
      </div>
    </WidgetCard>
  );
}

/* ─── SVG Icons ──────────────────────────────────────────────────────────── */

function PlusIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
      <path d="M12 5v14" /><path d="M5 12h14" />
    </svg>
  );
}

function SyncIcon({ color, spinning }: { color: string; spinning?: boolean }) {
  return (
    <svg
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="2" strokeLinecap="round"
      className={spinning ? "animate-spin" : ""}
    >
      <path d="M23 4v6h-6" /><path d="M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
    </svg>
  );
}

function ArrowIcon({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
      <path d="M5 12h14" /><path d="M12 5l7 7-7 7" />
    </svg>
  );
}
