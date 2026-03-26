"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FinanceWidget,
  GradesWidget,
  ScheduleWidget,
  TestsWidget,
  CollegeWidget,
  QuickActionsWidget,
  type FinanceSummary,
  type GradesSummary,
  type ScheduleToday,
  type TestsSummary,
  type CollegeSummary,
} from "@/components/modules/dashboard/dashboard-widgets";
import { useIsMobile } from "@/components/modules/finance/hooks";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function getDateStr(): string {
  const now = new Date();
  return `${DAYS[now.getDay()]}, ${MONTHS[now.getMonth()]} ${now.getDate()}`;
}

function getFirstName(email: string): string {
  const local = email.split("@")[0] ?? "";
  // Capitalize first letter of the part before any dots/numbers
  const name = local.split(/[._\-0-9]/)[0] ?? local;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export default function DashboardPage() {
  const m = useIsMobile();
  const [finance, setFinance] = useState<FinanceSummary | null | "loading">("loading");
  const [grades, setGrades] = useState<GradesSummary | null | "loading">("loading");
  const [schedule, setSchedule] = useState<ScheduleToday | null | "loading">("loading");
  const [tests, setTests] = useState<TestsSummary | null | "loading">("loading");
  const [college, setCollege] = useState<CollegeSummary | null | "loading">("loading");
  const [userEmail, setUserEmail] = useState("");

  // Fetch all summaries independently
  useEffect(() => {
    // Get user email from cookie/header for greeting
    fetch("/api/dashboard/finance-summary")
      .then((r) => (r.ok ? r.json() : null))
      .then(setFinance)
      .catch(() => setFinance(null));

    fetch("/api/dashboard/grades-summary")
      .then((r) => (r.ok ? r.json() : null))
      .then(setGrades)
      .catch(() => setGrades(null));

    fetch("/api/dashboard/schedule-today")
      .then((r) => (r.ok ? r.json() : null))
      .then(setSchedule)
      .catch(() => setSchedule(null));

    fetch("/api/dashboard/tests-summary")
      .then((r) => (r.ok ? r.json() : null))
      .then(setTests)
      .catch(() => setTests(null));

    fetch("/api/dashboard/college-summary")
      .then((r) => (r.ok ? r.json() : null))
      .then(setCollege)
      .catch(() => setCollege(null));
  }, []);

  // Get email for greeting from the header element
  useEffect(() => {
    const el = document.querySelector("[data-user-email]");
    if (el) setUserEmail(el.getAttribute("data-user-email") ?? "");
  }, []);

  const syncGrades = useCallback(async () => {
    await fetch("/api/grades/sync", { method: "POST" });
    const res = await fetch("/api/dashboard/grades-summary");
    if (res.ok) setGrades(await res.json());
  }, []);

  const refreshSchedule = useCallback(async () => {
    const res = await fetch("/api/dashboard/schedule-today");
    if (res.ok) setSchedule(await res.json());
  }, []);

  return (
    <div className="flex flex-col gap-6">
      {/* Greeting */}
      <div>
        <h1 className={`font-bold text-[#1E1E1C] ${m ? "text-xl" : "text-2xl"}`}>
          {getGreeting()}{userEmail ? `, ${getFirstName(userEmail)}` : ""}
        </h1>
        <p className="mt-0.5 text-sm text-[#6E6C66]">{getDateStr()}</p>
      </div>

      {/* Bento grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {/* Schedule — tall left column */}
        <div className="md:row-span-2 [&>div]:h-full">
          {schedule === "loading" ? (
            <SkeletonSchedule />
          ) : (
            <ScheduleWidget data={schedule} />
          )}
        </div>

        {/* Finance */}
        {finance === "loading" ? (
          <SkeletonFinance />
        ) : (
          <FinanceWidget data={finance} />
        )}

        {/* Grades */}
        {grades === "loading" ? (
          <SkeletonGrades />
        ) : (
          <GradesWidget data={grades} onSync={syncGrades} />
        )}

        {/* Tests */}
        {tests === "loading" ? (
          <SkeletonGeneric accent="#4A7C6F" />
        ) : (
          <TestsWidget data={tests} />
        )}

        {/* College */}
        {college === "loading" ? (
          <SkeletonCollege />
        ) : (
          <CollegeWidget data={college} />
        )}

        {/* Quick Actions — full-width bottom row */}
        <div className="md:col-span-2 xl:col-span-3">
          <QuickActionsWidget onSyncCalendar={refreshSchedule} />
        </div>
      </div>
    </div>
  );
}

/* ─── Skeleton Loaders ───────────────────────────────────────────────────── */

function SkeletonBar({ w = "100%", h = 12 }: { w?: string; h?: number }) {
  return (
    <div
      className="animate-pulse rounded bg-[#ECEAE5]"
      style={{ width: w, height: h }}
    />
  );
}

function SkeletonCard({ accent, children }: { accent: string; children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] p-5"
      style={{ borderLeft: `3px solid ${accent}` }}
    >
      {children}
    </div>
  );
}

function SkeletonHeader() {
  return (
    <div className="mb-4 flex items-center gap-2">
      <div className="h-2 w-2 animate-pulse rounded-full bg-[#E4E2DC]" />
      <SkeletonBar w="80px" h={12} />
    </div>
  );
}

function SkeletonFinance() {
  return (
    <SkeletonCard accent="#8C7355">
      <SkeletonHeader />
      <SkeletonBar w="120px" h={28} />
      <div className="mt-1"><SkeletonBar w="100px" h={12} /></div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <SkeletonBar h={32} />
        <SkeletonBar h={32} />
        <SkeletonBar h={32} />
      </div>
      <div className="mt-4"><SkeletonBar h={48} /></div>
    </SkeletonCard>
  );
}

function SkeletonGrades() {
  return (
    <SkeletonCard accent="#5A7FA8">
      <SkeletonHeader />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <div className="h-2 w-2 animate-pulse rounded-full bg-[#E4E2DC]" />
            <SkeletonBar w="60%" h={14} />
            <div className="ml-auto"><SkeletonBar w="36px" h={14} /></div>
          </div>
        ))}
      </div>
    </SkeletonCard>
  );
}

function SkeletonCollege() {
  return (
    <SkeletonCard accent="#5A7FA8">
      <SkeletonHeader />
      <div className="mb-3"><SkeletonBar h={8} /></div>
      <div className="mb-3 flex gap-1.5">
        <SkeletonBar w="60px" h={20} />
        <SkeletonBar w="50px" h={20} />
        <SkeletonBar w="50px" h={20} />
      </div>
      <SkeletonBar h={44} />
    </SkeletonCard>
  );
}

function SkeletonGeneric({ accent }: { accent: string }) {
  return (
    <SkeletonCard accent={accent}>
      <SkeletonHeader />
      <div className="flex flex-col gap-3 py-2">
        <SkeletonBar h={14} />
        <SkeletonBar w="80%" h={14} />
        <SkeletonBar w="60%" h={14} />
      </div>
    </SkeletonCard>
  );
}

function SkeletonSchedule() {
  return (
    <SkeletonCard accent="#6E6C66">
      <SkeletonHeader />
      <div className="flex flex-col gap-3 py-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <div className="h-2 w-2 animate-pulse rounded-full bg-[#E4E2DC]" />
            <div className="flex-1">
              <SkeletonBar w={`${70 - i * 5}%`} h={14} />
              <div className="mt-1"><SkeletonBar w="40%" h={10} /></div>
            </div>
          </div>
        ))}
      </div>
    </SkeletonCard>
  );
}
