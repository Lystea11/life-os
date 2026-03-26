"use client";

import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { Transaction, BudgetGoalRow as BudgetGoal } from "@/types/finance";
import { C, MONTHS } from "./constants";
import { fmt, fmtAxis, sym } from "./utils";
import { useIsMobile } from "./hooks";
import { Icon, ICONS } from "./icons";
import { ChartTip, KpiCard, SectionHead, FinCard, CardTitle, EmptyState } from "./ui";

/* ─── Budget view ────────────────────────────────────────────────────────── */
export function BudgetView({
  transactions,
  budgetGoals,
  onSaveBudget,
}: {
  transactions: Transaction[];
  budgetGoals: BudgetGoal[];
  onSaveBudget: (goals: Pick<BudgetGoal, "category" | "budget">[]) => void;
}) {
  const [incomeGoal, setIncomeGoal] = useState(2000);
  const [savingsPct, setSavingsPct] = useState(20);

  useEffect(() => {
    const ig = budgetGoals.find((g) => g.category === "monthly_income_goal")?.budget;
    const sp = budgetGoals.find((g) => g.category === "savings_goal_pct")?.budget;
    if (ig !== undefined) setIncomeGoal(ig);
    if (sp !== undefined) setSavingsPct(sp);
  }, [budgetGoals]);

  // Debounce save
  useEffect(() => {
    const timer = setTimeout(() => {
      onSaveBudget([
        { category: "monthly_income_goal", budget: incomeGoal },
        { category: "savings_goal_pct", budget: savingsPct },
      ]);
    }, 500);
    return () => clearTimeout(timer);
  }, [incomeGoal, savingsPct, onSaveBudget]);

  const months = [...new Set(transactions.map((t) => t.date.slice(0, 7)))].sort();
  const latest = months[months.length - 1] || new Date().toISOString().slice(0, 7);
  const label = `${MONTHS[+latest.split("-")[1] - 1]} ${latest.split("-")[0]}`;

  const actualIncome = transactions
    .filter((t) => t.type === "income" && t.date.startsWith(latest))
    .reduce((s, t) => s + t.amount, 0);
  const actualExpenses = Math.abs(
    transactions
      .filter((t) => t.type === "expense" && t.date.startsWith(latest))
      .reduce((s, t) => s + t.amount, 0)
  );
  const actualSavings = actualIncome - actualExpenses;
  const actualSavingsPct = actualIncome > 0 ? Math.max(0, (actualSavings / actualIncome) * 100) : 0;

  const targetSavings = (incomeGoal * savingsPct) / 100;

  return (
    <div className="flex flex-col gap-6">
      <SectionHead title="Budgeting" sub="Set your goals and track your progress" />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Goal Setting */}
        <FinCard className="flex flex-col gap-8 !p-6 md:!p-8">
          <div>
            <CardTitle className="mb-6">Income & Savings Goals</CardTitle>

            <div className="flex flex-col gap-8">
              {/* Income Goal Slider */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#6E6C66]">Monthly Income Goal</label>
                  <span className="font-display text-2xl font-bold text-[#1E1E1C]">{fmt(incomeGoal)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10000"
                  step="100"
                  value={incomeGoal}
                  onChange={(e) => {
                    setIncomeGoal(+e.target.value);
                  }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#ECEAE5]"
                  style={{ accentColor: C.coral }}
                />
              </div>

              {/* Savings Goal Slider */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#6E6C66]">Savings Goal (%)</label>
                  <span className="font-display text-2xl font-bold text-[#1E1E1C]">{savingsPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={savingsPct}
                  onChange={(e) => {
                    setSavingsPct(+e.target.value);
                  }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#ECEAE5]"
                  style={{ accentColor: C.coral }}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl p-4 border" style={{ background: C.coralLight, borderColor: C.coral }}>
            <div className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color: C.coral }}>Target Monthly Savings</div>
            <div className="text-2xl font-bold" style={{ color: C.coral }}>{fmt(targetSavings)}</div>
            <p className="mt-2 text-xs leading-relaxed text-[#6E6C66]">
              To hit your {savingsPct}% goal on {fmt(incomeGoal)} income, you need to save {fmt(targetSavings)} each month.
            </p>
          </div>
        </FinCard>

        {/* Progress Tracking */}
        <div className="flex flex-col gap-4">
          <FinCard className="!p-6">
            <CardTitle className="mb-4">Monthly Progress ({label})</CardTitle>

            <div className="flex flex-col gap-6">
              {/* Income Progress */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#6E6C66]">Income Progress</span>
                  <span className="text-[#6E6C66]">{fmt(actualIncome)} / {fmt(incomeGoal)}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECEAE5]">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (actualIncome / incomeGoal) * 100)}%`, background: C.green }}
                  />
                </div>
              </div>

              {/* Savings Progress */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#6E6C66]">Savings Progress</span>
                  <span className="text-[#6E6C66]">{fmt(actualSavings)} / {fmt(targetSavings)}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECEAE5]">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (actualSavings / targetSavings) * 100)}%`, background: C.coral }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="rounded-lg p-3 border bg-[#FAFAF8] border-[#ECEAE5]">
                  <div className="text-[10px] font-bold text-[#6E6C66] uppercase tracking-tighter">Current Rate</div>
                  <div className="text-lg font-bold text-[#1E1E1C]">{actualSavingsPct.toFixed(1)}%</div>
                </div>
                <div className="rounded-lg p-3 border bg-[#FAFAF8] border-[#ECEAE5]">
                  <div className="text-[10px] font-bold text-[#6E6C66] uppercase tracking-tighter">Left to Save</div>
                  <div className="text-lg font-bold text-[#1E1E1C]">{fmt(Math.max(0, targetSavings - actualSavings))}</div>
                </div>
              </div>
            </div>
          </FinCard>

          <FinCard className="flex-1 !p-6">
            <CardTitle className="mb-4">Quick Insights</CardTitle>
            <div className="flex flex-col gap-3">
              {actualSavingsPct >= savingsPct ? (
                <div className="flex gap-3 items-start p-3 rounded-lg border" style={{ background: C.greenBg, borderColor: C.green + "33" }}>
                  <div className="mt-0.5 text-lg" style={{ color: C.green }}>&#x2728;</div>
                  <p className="text-[13px] text-[#3C3B38] leading-snug">
                    Great job! You are currently saving <span className="font-bold" style={{ color: C.green }}>{actualSavingsPct.toFixed(1)}%</span> of your income, which is above your goal.
                  </p>
                </div>
              ) : (
                <div className="flex gap-3 items-start p-3 rounded-lg border" style={{ background: C.amberBg, borderColor: C.amber + "33" }}>
                  <div className="mt-0.5 text-lg" style={{ color: C.amber }}>&#x1F4A1;</div>
                  <p className="text-[13px] text-[#3C3B38] leading-snug">
                    You&apos;re at <span className="font-bold" style={{ color: C.amber }}>{actualSavingsPct.toFixed(1)}%</span> savings. Try to reduce small expenses to reach your {savingsPct}% goal.
                  </p>
                </div>
              )}

              <div className="flex gap-3 items-start p-3 rounded-lg border" style={{ background: C.blueBg, borderColor: C.blue + "33" }}>
                <div className="mt-0.5 text-lg" style={{ color: C.blue }}>&#x1F4C8;</div>
                <p className="text-[13px] text-[#3C3B38] leading-snug">
                  Your total income this month is <span className="font-bold" style={{ color: C.blue }}>{fmt(actualIncome)}</span>.
                  {actualIncome < incomeGoal ? ` You're ${fmt(incomeGoal - actualIncome)} away from your target.` : " You've exceeded your income goal!"}
                </p>
              </div>
            </div>
          </FinCard>
        </div>
      </div>
    </div>
  );
}
