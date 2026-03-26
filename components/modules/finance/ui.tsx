"use client";

import { C } from "./constants";
import { fmtF } from "./utils";
import { useIsMobile } from "./hooks";

/* ─── Chart tooltip ──────────────────────────────────────────────────────── */
interface TipPayload {
  color: string;
  name: string;
  value: number;
}
interface ChartTipProps {
  active?: boolean;
  payload?: TipPayload[];
  label?: string;
}
export function ChartTip({ active, payload, label }: ChartTipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-3.5 py-2.5 shadow-lg">
      <div className="mb-1.5 text-[11px] font-medium text-[#6E6C66]">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-[13px] font-semibold text-[#1E1E1C]">
          <div className="h-2 w-2 rounded-sm" style={{ background: p.color }} />
          {p.name}: {fmtF(p.value)}
        </div>
      ))}
    </div>
  );
}

/* ─── KPI card ───────────────────────────────────────────────────────────── */
interface KpiCardProps {
  label: string;
  value: string | number;
  sub?: string;
  trend?: string;
  trendUp?: boolean;
}
export function KpiCard({ label, value, sub, trend, trendUp }: KpiCardProps) {
  const m = useIsMobile();
  return (
    <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] px-4 py-3.5 md:rounded-[14px] md:px-6 md:py-5">
      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6E6C66] md:mb-2.5 md:text-[11px]">
        {label}
      </div>
      <div
        className="font-display text-xl font-bold leading-none text-[#1E1E1C] md:text-[26px]"
      >
        {value}
      </div>
      {(sub || trend) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {trend && (
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
              style={{
                color: trendUp ? C.green : C.red,
                background: trendUp ? C.greenBg : C.redBg,
              }}
            >
              {trendUp ? "↑" : "↓"} {trend}
            </span>
          )}
          {sub && <span className="text-xs text-[#6E6C66]">{sub}</span>}
        </div>
      )}
    </div>
  );
}

/* ─── Section heading ────────────────────────────────────────────────────── */
export function SectionHead({ title, sub }: { title: string; sub?: string }) {
  const m = useIsMobile();
  return (
    <div className="mb-2.5 md:mb-5">
      {!m && (
        <h2 className="font-display text-[22px] font-bold text-[#1E1E1C]">
          {title}
        </h2>
      )}
      {sub && (
        <p className="mt-0 text-[13px] text-[#6E6C66] md:mt-1">{sub}</p>
      )}
    </div>
  );
}

/* ─── Card ───────────────────────────────────────────────────────────────── */
export function FinCard({
  children,
  className = "",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] p-4 md:rounded-[14px] md:p-6 ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`text-[13px] font-bold tracking-tight text-[#1E1E1C] ${className ?? "mb-4"}`}>
      {children}
    </div>
  );
}

/* ─── Legend dots ─────────────────────────────────────────────────────────── */
export function LegendDots({ items }: { items: [string, string][] }) {
  return (
    <div className="mt-3 flex gap-4">
      {items.map(([l, col]) => (
        <div key={l} className="flex items-center gap-1.5 text-xs text-[#6E6C66]">
          <div className="h-2.5 w-2.5 rounded-sm" style={{ background: col }} />
          {l}
        </div>
      ))}
    </div>
  );
}

/* ─── Empty state ────────────────────────────────────────────────────────── */
export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center text-[#6E6C66]">
      <div className="mb-3 text-4xl opacity-40">📊</div>
      <div className="mb-1.5 text-sm font-semibold text-[#3C3B38]">No data yet</div>
      <div className="text-[13px]">{message}</div>
    </div>
  );
}
