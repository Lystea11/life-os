"use client";

import { useState, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import type { PieLabelRenderProps } from "recharts";
import type { Transaction } from "@/types/finance";
import { C, PIE_COLORS } from "./constants";
import { fmt, fmtF, fmtAxis } from "./utils";
import { useIsMobile } from "./hooks";
import { ChartTip, SectionHead, FinCard, CardTitle, EmptyState } from "./ui";

export function AnalyticsView({ transactions }: { transactions: Transaction[] }) {
  const m = useIsMobile();
  const [period, setPeriod] = useState("all");

  const filtered = useMemo(() => {
    if (period === "all") return transactions;
    const months = +period.replace("m", "");
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - months);
    return transactions.filter((t) => new Date(t.date) >= cutoff);
  }, [transactions, period]);

  if (!transactions.length)
    return (
      <div className="flex flex-col gap-5">
        <SectionHead title="Analytics" sub="Patterns and deep insights" />
        <EmptyState message="Add transactions to unlock analytics." />
      </div>
    );

  const catSpend: Record<string, number> = {};
  filtered
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      catSpend[t.category] = (catSpend[t.category] || 0) + Math.abs(t.amount);
    });
  const topCats = Object.entries(catSpend).sort((a, b) => b[1] - a[1]);

  const incBreak: Record<string, number> = {};
  filtered
    .filter((t) => t.type === "income")
    .forEach((t) => {
      incBreak[t.category] = (incBreak[t.category] || 0) + t.amount;
    });
  const incPie = Object.entries(incBreak).map(([name, value]) => ({ name, value }));

  const weekMap: Record<string, number> = {};
  filtered
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      const d = new Date(t.date);
      const wk = Math.ceil(d.getDate() / 7);
      const k = `${t.date.slice(0, 7)}-W${wk}`;
      weekMap[k] = (weekMap[k] || 0) + Math.abs(t.amount);
    });
  const weekData = Object.entries(weekMap)
    .sort()
    .slice(-10)
    .map(([k, v]) => ({ week: k.slice(5), amount: v }));

  return (
    <div className="flex flex-col gap-5">
      {/* Header + period filter */}
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-0">
        <SectionHead title="Analytics" sub="Patterns and deep insights" />
        <div className="flex gap-1.5 md:mt-1">
          {(
            [
              ["all", "All"],
              ["3m", "3M"],
              ["6m", "6M"],
              ["12m", "12M"],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              onClick={() => setPeriod(v)}
              className="rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors md:py-[7px]"
              style={{
                borderColor: period === v ? C.coral : C.border,
                background: period === v ? C.coralLight : "transparent",
                color: period === v ? C.coralDark : C.muted,
              }}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Top spending + income sources */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        <FinCard>
          <CardTitle>Top Spending Categories</CardTitle>
          {topCats.length ? (
            <div className="flex flex-col gap-3.5">
              {topCats.map(([cat, amt], i) => {
                const max = topCats[0][1];
                return (
                  <div key={cat}>
                    <div className="mb-1.5 flex justify-between">
                      <span className="text-[13px] font-semibold text-[#1E1E1C]">{cat}</span>
                      <span className="text-[13px] text-[#6E6C66]">{fmt(amt)}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#ECEAE5]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(amt / max) * 100}%`,
                          background: PIE_COLORS[i % PIE_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState message="No expense data in this period." />
          )}
        </FinCard>

        <FinCard>
          <CardTitle>Income Sources</CardTitle>
          {incPie.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={incPie}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  label={(props: PieLabelRenderProps) =>
                    `${props.name ?? ""} ${(((props.percent ?? 0) as number) * 100).toFixed(0)}%`
                  }
                  labelLine={{ stroke: C.border }}
                >
                  {incPie.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => fmtF(Number(v))}
                  contentStyle={{
                    background: C.white,
                    border: `1px solid ${C.border}`,
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState message="No income data in this period." />
          )}
        </FinCard>
      </div>

      {/* Weekly spending trend */}
      {weekData.length > 0 && (
        <FinCard>
          <CardTitle>Weekly Spending Trend</CardTitle>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weekData}>
              <defs>
                <linearGradient id="wkG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.coral} stopOpacity={0.14} />
                  <stop offset="100%" stopColor={C.coral} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke={C.border} vertical={false} />
              <XAxis dataKey="week" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={fmtAxis} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="amount" name="Spent" stroke={C.coral} strokeWidth={2} fill="url(#wkG)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </FinCard>
      )}

      {/* Expense distribution */}
      {topCats.length > 0 && (
        <FinCard>
          <CardTitle>Expense Distribution</CardTitle>
          <ResponsiveContainer width="100%" height={Math.max(180, topCats.length * 30)}>
            <BarChart
              data={topCats.map(([n, v]) => ({ name: n, value: v }))}
              layout="vertical"
              barSize={12}
            >
              <CartesianGrid strokeDasharray="2 4" stroke={C.border} horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: C.muted, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={fmtAxis}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: C.inkMid, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={95}
              />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="value" name="Amount" radius={[0, 4, 4, 0]}>
                {topCats.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </FinCard>
      )}
    </div>
  );
}
