"use client";

import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import type { Transaction } from "@/types/finance";
import { C, PIE_COLORS, MONTHS, INVESTING_CATS } from "./constants";
import { fmt, fmtF, fmtAxis } from "./utils";
import { useIsMobile } from "./hooks";
import {
  ChartTip, KpiCard, SectionHead, FinCard, CardTitle, LegendDots, EmptyState,
} from "./ui";

export function DashboardView({ transactions }: { transactions: Transaction[] }) {
  const m = useIsMobile();

  if (!transactions.length)
    return (
      <div className="flex flex-col gap-5">
        <SectionHead title="Overview" sub="Your financial summary at a glance" />
        <EmptyState message="Add your first transaction to get started." />
      </div>
    );

  // Robust categorization
  const isInv = (t: Transaction) => t.type === "investment" || INVESTING_CATS.includes(t.category);
  const isInc = (t: Transaction) => t.type === "income" && !isInv(t);
  const isExp = (t: Transaction) => (t.type === "expense" || !t.type) && !isInv(t);

  const income = transactions.filter(isInc).reduce((s, t) => s + Math.abs(t.amount), 0);
  const expenses = transactions.filter(isExp).reduce((s, t) => s + Math.abs(t.amount), 0);
  const invested = transactions.filter(isInv).reduce((s, t) => s + Math.abs(t.amount), 0);
  
  const net = income - expenses - invested;
  const rate = income > 0 ? (((income - expenses) / income) * 100).toFixed(1) : "0";
  const investRate = income > 0 ? ((invested / income) * 100).toFixed(1) : "0";

  // Monthly data
  const monthMap: Record<string, { label: string; income: number; expenses: number; invested: number }> = {};
  transactions.forEach((t) => {
    const [y, mo] = t.date.split("-");
    const k = `${y}-${mo}`;
    if (!monthMap[k]) monthMap[k] = { label: MONTHS[+mo - 1], income: 0, expenses: 0, invested: 0 };
    
    const amt = Math.abs(t.amount);
    if (isInc(t)) monthMap[k].income += amt;
    else if (isInv(t)) monthMap[k].invested += amt;
    else monthMap[k].expenses += amt;
  });
  const monthly = Object.entries(monthMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([_, d]) => ({ ...d, net: d.income - d.expenses - d.invested }));

  // Pie data
  const catMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      catMap[t.category] = (catMap[t.category] || 0) + Math.abs(t.amount);
    });
  const pieData = Object.entries(catMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Balance over time (aggregated by day)
  const dayMap: Record<string, number> = {};
  transactions.forEach(t => {
    dayMap[t.date] = (dayMap[t.date] || 0) + t.amount;
  });
  
  let runningBal = 0;
  const balance = Object.entries(dayMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, change]) => {
      runningBal += change;
      return { 
        d: date.slice(5), // MM-DD
        fullDate: date,
        v: +runningBal.toFixed(2) 
      };
    });

  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  return (
    <div className="flex flex-col gap-5">
      <SectionHead title="Overview" sub="Your financial summary at a glance" />

      {/* Main Balance Card */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E4E2DC] bg-[#FFFFFF] p-6 md:p-8">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#6E6C66]">Current Balance</div>
            <div className="mt-1 font-display text-4xl font-bold text-[#1E1E1C] md:text-5xl">
              {fmtF(net)}
            </div>
          </div>
          <div className="mt-4 flex gap-4 md:mt-0">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E6C66]">Invest Rate</span>
              <span className="text-lg font-bold" style={{ color: C.blue }}>{investRate}%</span>
            </div>
            <div className="h-10 w-[1px] bg-[#E4E2DC]" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E6C66]">Savings Rate</span>
              <span 
                className="text-lg font-bold"
                style={{ color: +rate >= 0 ? C.green : C.red }}
              >
                {rate}%
              </span>
            </div>
          </div>
        </div>
        {/* Decorative background gradient */}
        <div 
          className="absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[80px]" 
          style={{ background: `${C.coral}1a` }}
        />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3.5">
        <KpiCard label="Total Income" value={fmt(income)} sub="All time" />
        <KpiCard label="Total Expenses" value={fmt(expenses)} sub="All time" />
        <KpiCard label="Total Invested" value={fmt(invested)} sub="Staked assets" />
        <KpiCard label="Net Account" value={fmt(net)} sub="Available cash" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[3fr_2fr] md:gap-4">
        <FinCard>
          <CardTitle>Monthly Cash Flow</CardTitle>
          <ResponsiveContainer width="100%" height={m ? 180 : 220}>
            <BarChart data={monthly} barCategoryGap="35%" barGap={3}>
              <CartesianGrid strokeDasharray="2 4" stroke={C.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: C.muted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={fmtAxis} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="income" name="Income" fill={C.green} radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill={C.coral} radius={[4, 4, 0, 0]} />
              <Bar dataKey="invested" name="Invested" fill={C.blue} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <LegendDots items={[["Income", C.green], ["Expenses", C.coral], ["Invested", C.blue]]} />
        </FinCard>

        <FinCard>
          <CardTitle>Spending Breakdown</CardTitle>
          {pieData.length ? (
            <>
              <ResponsiveContainer width="100%" height={170}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={76} paddingAngle={2} dataKey="value">
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => fmtF(Number(v))}
                    contentStyle={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-1 flex flex-col gap-1.5">
                {pieData.slice(0, 5).map((d, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="h-2 w-2 rounded-sm" style={{ background: PIE_COLORS[i] }} />
                      <span className="text-xs text-[#3C3B38]">{d.name}</span>
                    </div>
                    <span className="text-xs text-[#6E6C66]">{fmt(d.value)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState message="No expense data yet." />
          )}
        </FinCard>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[3fr_2fr] md:gap-4">
        <FinCard>
          <CardTitle>Account Balance Over Time</CardTitle>
          <ResponsiveContainer width="100%" height={m ? 140 : 160}>
            <AreaChart data={balance}>
              <defs>
                <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.coral} stopOpacity={0.15} />
                  <stop offset="100%" stopColor={C.coral} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke={C.border} vertical={false} />
              <XAxis
                dataKey="d"
                tick={{ fill: C.muted, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval={Math.max(1, Math.floor(balance.length / 8))}
              />
              <YAxis tick={{ fill: C.muted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={fmtAxis} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="v" name="Balance" stroke={C.coral} strokeWidth={2} fill="url(#balGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </FinCard>

        <FinCard className="!p-5">
          <CardTitle>Recent Activity</CardTitle>
          <div className="flex flex-col">
            {recent.map((t, i) => (
              <div
                key={t.id}
                className="flex items-center justify-between py-2"
                style={{ borderBottom: i < recent.length - 1 ? `1px solid ${C.border}` : undefined }}
              >
                <div>
                  <div className="text-[13px] font-semibold text-[#1E1E1C]">{t.description}</div>
                  <div className="text-[11px] text-[#6E6C66]">
                    {t.date} · {t.category}
                  </div>
                </div>
                <div
                  className="font-display text-[13px] font-bold"
                  style={{ color: isInc(t) ? C.green : isInv(t) ? C.blue : C.red }}
                >
                  {fmt(t.amount)}
                </div>
              </div>
            ))}
          </div>
        </FinCard>
      </div>
    </div>
  );
}
