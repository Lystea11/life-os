"use client";

import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import type { Transaction } from "@/types/finance";
import { C, MONTHS, INVESTING_CATS } from "./constants";
import { fmt, fmtF, fmtAxis } from "./utils";
import { useIsMobile } from "./hooks";
import {
  ChartTip, KpiCard, SectionHead, FinCard, CardTitle, LegendDots, EmptyState,
} from "./ui";

export function CashFlowView({ transactions }: { transactions: Transaction[] }) {
  const m = useIsMobile();

  if (!transactions.length)
    return (
      <div className="flex flex-col gap-5">
        <SectionHead title="Cash Flow" sub="Income vs expenses over time" />
        <EmptyState message="Add transactions to view cash flow analysis." />
      </div>
    );

  // Robust categorization
  const isInv = (t: Transaction) => t.type === "investment" || INVESTING_CATS.includes(t.category);
  const isInc = (t: Transaction) => t.type === "income" && !isInv(t);
  const isExp = (t: Transaction) => (t.type === "expense" || !t.type) && !isInv(t);

  const monthMap: Record<string, { label: string; income: number; expenses: number; invested: number }> = {};
  transactions.forEach((t) => {
    const [y, mo] = t.date.split("-");
    const k = `${y}-${mo}`;
    if (!monthMap[k])
      monthMap[k] = { label: `${MONTHS[+mo - 1]} '${y.slice(2)}`, income: 0, expenses: 0, invested: 0 };
    
    const amt = Math.abs(t.amount);
    if (isInc(t)) monthMap[k].income += amt;
    else if (isInv(t)) monthMap[k].invested += amt;
    else monthMap[k].expenses += amt;
  });
  const data = Object.entries(monthMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([_, d]) => ({
      ...d,
      net: d.income - d.expenses - d.invested,
      rate: d.income > 0 ? +((d.income - d.expenses) / d.income * 100).toFixed(1) : 0,
    }));
  const avgRate = data.length
    ? (data.reduce((s, d) => s + d.rate, 0) / data.length).toFixed(1)
    : "0";
  const avgNet = data.length ? data.reduce((s, d) => s + d.net, 0) / data.length : 0;

  return (
    <div className="flex flex-col gap-5">
      <SectionHead title="Cash Flow" sub="Income vs expenses over time" />

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3.5">
        <KpiCard label="Total Income" value={fmt(data.reduce((s, d) => s + d.income, 0))} sub="All periods" />
        <KpiCard label="Total Expenses" value={fmt(data.reduce((s, d) => s + d.expenses, 0))} sub="All periods" />
        <KpiCard label="Avg Monthly Net" value={fmtF(avgNet)} sub="Per month" />
        <KpiCard label="Avg Savings Rate" value={`${avgRate}%`} sub="Across all months" />
      </div>

      {/* Income vs Expenses area */}
      <FinCard>
        <CardTitle>Income vs Expenses</CardTitle>
        <ResponsiveContainer width="100%" height={m ? 200 : 240}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="iG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.green} stopOpacity={0.18} />
                <stop offset="100%" stopColor={C.green} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="eG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.coral} stopOpacity={0.18} />
                <stop offset="100%" stopColor={C.coral} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke={C.border} vertical={false} />
            <XAxis dataKey="label" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={fmtAxis} />
            <Tooltip content={<ChartTip />} />
            <Area type="monotone" dataKey="income" name="Income" stroke={C.green} strokeWidth={2.5} fill="url(#iG)" dot={false} />
            <Area type="monotone" dataKey="expenses" name="Expenses" stroke={C.coral} strokeWidth={2.5} fill="url(#eG)" dot={false} />
            <Area type="monotone" dataKey="invested" name="Invested" stroke={C.blue} strokeWidth={2.5} fill="transparent" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
        <LegendDots items={[["Income", C.green], ["Expenses", C.coral], ["Invested", C.blue]]} />
      </FinCard>

      {/* Net + Savings rate */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        <FinCard>
          <CardTitle>Net Cash Flow</CardTitle>
          <ResponsiveContainer width="100%" height={m ? 180 : 200}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="2 4" stroke={C.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={fmtAxis} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="net" name="Net" radius={[4, 4, 0, 0]}>
                {data.map((d, i) => (
                  <Cell key={i} fill={d.net >= 0 ? C.green : C.red} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </FinCard>
        <FinCard>
          <CardTitle>Savings Rate %</CardTitle>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="2 4" stroke={C.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `${v}%`} />
              <Tooltip
                formatter={(v) => `${v}%`}
                contentStyle={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12 }}
              />
              <Line type="monotone" dataKey="rate" name="Savings Rate" stroke={C.coral} strokeWidth={2.5} dot={{ r: 4, fill: C.coral, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </FinCard>
      </div>

      {/* Monthly summary table */}
      <FinCard className="!p-0 !overflow-hidden">
        <div className="px-4 pb-2.5 pt-4 text-[13px] font-bold text-[#1E1E1C] md:px-5 md:pt-5">
          Monthly Summary
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse md:min-w-0">
            <thead>
              <tr>
                {["Month", "Income", "Expenses", "Invested", "Net", "Savings Rate"].map((h) => (
                  <th
                    key={h}
                    className="border-b border-[#E4E2DC] bg-[#FAFAF8] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-[#6E6C66]"
                    style={{ textAlign: h === "Month" ? "left" : "right" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => (
                <tr key={i} className="border-b border-[#ECEAE5] transition-colors hover:bg-[#ECEAE5]">
                  <td className="px-4 py-3 text-[13px] font-bold text-[#3C3B38]">{d.label}</td>
                  <td className="px-4 py-3 text-right font-display text-[13px]" style={{ color: C.green }}>
                    {fmtF(d.income)}
                  </td>
                  <td className="px-4 py-3 text-right font-display text-[13px]" style={{ color: C.red }}>
                    {fmtF(d.expenses)}
                  </td>
                  <td className="px-4 py-3 text-right font-display text-[13px]" style={{ color: C.blue }}>
                    {fmtF(d.invested)}
                  </td>
                  <td
                    className="px-4 py-3 text-right font-display text-[13px] font-bold"
                    style={{ color: d.net >= 0 ? C.green : C.red }}
                  >
                    {fmtF(d.net)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        background: d.rate >= 20 ? C.greenBg : C.amberBg,
                        color: d.rate >= 20 ? C.green : C.amber,
                      }}
                    >
                      {d.rate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </FinCard>
    </div>
  );
}
