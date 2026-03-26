"use client";

import { useState, useEffect } from "react";
import type { Transaction, FinancialGoal } from "@/types/finance";
import { C, MONTHS } from "./constants";
import { fmt } from "./utils";
import { SectionHead, FinCard, CardTitle } from "./ui";

export function InvestingView({
  transactions,
  financialGoals,
  onSaveGoals,
}: {
  transactions: Transaction[];
  financialGoals: FinancialGoal[];
  onSaveGoals: (goals: FinancialGoal[]) => void;
}) {
  const [investPct, setInvestPct] = useState(30);

  useEffect(() => {
    const ip = financialGoals.find((g) => g.category === "invest_pct_goal")?.budget;
    if (ip !== undefined) setInvestPct(ip);
  }, [financialGoals]);

  // Debounce save
  useEffect(() => {
    const timer = setTimeout(() => {
      onSaveGoals([
        { category: "invest_pct_goal", budget: investPct },
      ]);
    }, 500);
    return () => clearTimeout(timer);
  }, [investPct, onSaveGoals]);

  const months = [...new Set(transactions.map((t) => t.date.slice(0, 7)))].sort();
  const latest = months[months.length - 1] || new Date().toISOString().slice(0, 7);
  const label = `${MONTHS[+latest.split("-")[1] - 1]} ${latest.split("-")[0]}`;

  const actualIncome = transactions
    .filter((t) => t.type === "income" && t.date.startsWith(latest))
    .reduce((s, t) => s + t.amount, 0);

  const actualInvested = Math.abs(
    transactions
      .filter((t) => t.type === "investment" && t.date.startsWith(latest))
      .reduce((s, t) => s + t.amount, 0)
  );

  const currentInvestRate = actualIncome > 0 ? (actualInvested / actualIncome) * 100 : 0;
  const targetInvestAmount = (actualIncome * investPct) / 100;

  // Breakdown by asset
  const assetMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === "investment")
    .forEach((t) => {
      assetMap[t.category] = (assetMap[t.category] || 0) + Math.abs(t.amount);
    });
  const assets = Object.entries(assetMap).sort((a, b) => b[1] - a[1]);

  return (
    <div className="flex flex-col gap-6">
      <SectionHead title="Investing" sub="Stake your capital and track your growth" />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Goal Setting */}
        <FinCard className="flex flex-col gap-8 !p-6 md:!p-8">
          <div>
            <CardTitle className="mb-6">Investment Strategy</CardTitle>
            
            <div className="flex flex-col gap-8">
              {/* Invest Rate Slider */}
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#6E6C66]">Target Invest Rate</label>
                  <span className="font-display text-3xl font-bold text-[#1E1E1C]">{investPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={investPct}
                  onChange={(e) => setInvestPct(+e.target.value)}
                  className="h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-[#ECEAE5]"
                  style={{ accentColor: C.blue }}
                />
                <p className="text-[11px] text-[#6E6C66] leading-relaxed">
                  Choose what percentage of your total income you want to stake into investments.
                  High-schoolers usually aim for <span className="text-[#5A7FA8] font-bold">20-40%</span>.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[#E0E9F3] p-5 border border-[#5A7FA8]">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#5A7FA8] mb-2">Target for {label}</div>
            <div className="text-3xl font-bold text-[#1E1E1C]">{fmt(targetInvestAmount)}</div>
            <p className="mt-2 text-xs text-[#6E6C66] leading-relaxed">
              Based on your current income of {fmt(actualIncome)}, you should stake {fmt(targetInvestAmount)} to hit your {investPct}% goal.
            </p>
          </div>
        </FinCard>

        {/* Progress Tracking */}
        <div className="flex flex-col gap-4">
          <FinCard className="!p-6">
            <CardTitle className="mb-6">Progress ({label})</CardTitle>
            
            <div className="flex flex-col gap-8">
              {/* Rate Progress */}
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-end text-xs">
                  <span className="font-bold uppercase tracking-tighter text-[#6E6C66]">Income Staked</span>
                  <span className="text-[#1E1E1C] font-bold text-lg">{currentInvestRate.toFixed(1)}% <span className="text-[#6E6C66] text-sm font-normal">/ {investPct}%</span></span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#ECEAE5]">
                  <div 
                    className="h-full transition-all duration-700 ease-out" 
                    style={{ 
                      width: `${Math.min(100, (currentInvestRate / investPct) * 100)}%`,
                      background: currentInvestRate >= investPct ? C.green : C.blue
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="rounded-lg bg-[#FAFAF8] p-4 border border-[#ECEAE5]">
                  <div className="text-[10px] font-bold text-[#6E6C66] uppercase tracking-widest mb-1">Total Income</div>
                  <div className="text-xl font-bold text-[#1E1E1C]">{fmt(actualIncome)}</div>
                </div>
                <div className="rounded-lg bg-[#FAFAF8] p-4 border border-[#ECEAE5]">
                  <div className="text-[10px] font-bold text-[#6E6C66] uppercase tracking-widest mb-1">Total Staked</div>
                  <div className="text-xl font-bold text-[#1E1E1C]" style={{ color: C.blue }}>{fmt(actualInvested)}</div>
                </div>
              </div>
            </div>
          </FinCard>

          <FinCard className="flex-1 !p-6">
            <CardTitle className="mb-4">Asset Breakdown</CardTitle>
            <div className="flex flex-col gap-3">
              {assets.length ? assets.map(([name, val], i) => (
                <div key={name} className="flex items-center justify-between py-1 border-b border-[#ECEAE5] last:border-0">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full" style={{ background: C.blue }} />
                    <span className="text-[13px] text-[#3C3B38]">{name}</span>
                  </div>
                  <span className="text-[13px] font-bold text-[#1E1E1C]">{fmt(val)}</span>
                </div>
              )) : (
                <p className="text-xs text-[#6E6C66] italic text-center py-4">No investments tracked yet.</p>
              )}
            </div>
          </FinCard>
        </div>
      </div>
    </div>
  );
}
