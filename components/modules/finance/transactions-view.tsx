"use client";

import { useState, useMemo } from "react";
import type { Transaction } from "@/types/finance";
import { C } from "./constants";
import { fmt, fmtF } from "./utils";
import { useIsMobile } from "./hooks";
import { Icon, ICONS } from "./icons";
import { SectionHead, FinCard, EmptyState } from "./ui";
import { TransactionDrawer } from "./transaction-drawer";

interface Props {
  transactions: Transaction[];
  onUpdate: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  onAddClick: () => void;
}

export function TransactionsView({ transactions, onUpdate, onDelete, onAddClick }: Props) {
  const m = useIsMobile();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [editTarget, setEditTarget] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filter !== "all") list = list.filter((t) => t.type === filter);
    if (search)
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(search.toLowerCase()) ||
          t.category.toLowerCase().includes(search.toLowerCase())
      );
    list.sort((a, b) => {
      let av: string | number = (a as unknown as Record<string, string | number>)[sortBy];
      let bv: string | number = (b as unknown as Record<string, string | number>)[sortBy];
      if (sortBy === "amount") {
        av = Math.abs(a.amount);
        bv = Math.abs(b.amount);
      }
      return sortDir === "asc" ? (av < bv ? -1 : 1) : av > bv ? -1 : 1;
    });
    return list;
  }, [transactions, filter, search, sortBy, sortDir]);

  const toggleSort = (col: string) => {
    if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortBy(col);
      setSortDir("desc");
    }
  };

  return (
    <>
      <div className="flex flex-col gap-3.5 md:gap-5">
        {/* Header */}
        <div className="flex items-start justify-between">
          <SectionHead title="Transactions" sub={`${transactions.length} total records`} />
          {!m && (
            <button
              onClick={onAddClick}
              className="mt-1 flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-[13px] font-bold text-white"
              style={{ background: C.coral, boxShadow: `0 4px 14px ${C.coral}40` }}
            >
              <Icon d={ICONS.plus} size={14} color="white" />
              Add Transaction
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-2.5">
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1 md:min-w-[200px] md:max-w-[320px]">
              <Icon
                d={ICONS.search}
                size={14}
                color={C.muted}
                style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search…"
                className="w-full rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] py-2.5 pl-9 pr-3 text-[13px] text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
              />
            </div>
            {m && (
              <div className="shrink-0 rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-2.5 py-2.5 text-[11px] text-[#6E6C66]">
                {filtered.length}
              </div>
            )}
          </div>
          <div className="flex">
            {(
              [
                ["all", "All"],
                ["income", "Income"],
                ["expense", "Expense"],
              ] as const
            ).map(([v, l], idx) => (
              <button
                key={v}
                onClick={() => setFilter(v)}
                className="flex-1 border-[1.5px] px-3 py-2.5 text-xs font-semibold transition-colors md:flex-initial md:rounded-lg md:px-4"
                style={{
                  borderColor: filter === v ? C.coral : C.border,
                  background: filter === v ? C.coralLight : "transparent",
                  color: filter === v ? C.coralDark : C.muted,
                  ...(m
                    ? {
                        borderRadius:
                          idx === 0
                            ? "8px 0 0 8px"
                            : idx === 2
                            ? "0 8px 8px 0"
                            : "0",
                        borderLeft: idx === 0 ? undefined : "none",
                      }
                    : {}),
                }}
              >
                {l}
              </button>
            ))}
          </div>
          {!m && (
            <div className="ml-auto rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#6E6C66]">
              {filtered.length} records
            </div>
          )}
        </div>

        {/* Mobile list */}
        {m ? (
          <div className="overflow-hidden rounded-lg border border-[#E4E2DC] bg-[#FFFFFF]">
            {!transactions.length ? (
              <div className="p-4">
                <EmptyState message="Tap + to record your first transaction." />
              </div>
            ) : filtered.length ? (
              filtered.map((t, i) => (
                <div
                  key={t.id}
                  onClick={() => setEditTarget(t)}
                  role="button"
                  tabIndex={0}
                  className="flex min-h-[56px] cursor-pointer items-center gap-3 px-4 py-3.5 transition-colors active:bg-[#ECEAE5]"
                  style={{
                    borderBottom:
                      i < filtered.length - 1 ? `1px solid ${C.border}` : undefined,
                  }}
                >
                  <div
                    className="h-9 w-1 shrink-0 rounded-full"
                    style={{ background: t.amount >= 0 ? C.green : C.coral }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-[#1E1E1C]">
                      {t.description}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span className="text-[11px] text-[#6E6C66]">{t.date}</span>
                      <span className="rounded-full bg-[#ECEAE5] px-1.5 py-0.5 text-[10px] font-semibold text-[#6E6C66]">
                        {t.category}
                      </span>
                    </div>
                  </div>
                  <div
                    className="shrink-0 font-display text-[15px] font-bold"
                    style={{ color: t.amount >= 0 ? C.green : C.red }}
                  >
                    {t.amount >= 0 ? "+" : ""}
                    {fmt(Math.abs(t.amount))}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4">
                <EmptyState message="No transactions match your search." />
              </div>
            )}
          </div>
        ) : (
          /* Desktop table */
          <FinCard className="!p-0 !overflow-hidden">
            {!transactions.length ? (
              <div className="p-5">
                <EmptyState message="Click 'Add Transaction' to record your first entry." />
              </div>
            ) : (
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    {(
                      [
                        ["date", "Date", "left"],
                        ["description", "Description", "left"],
                        ["category", "Category", "left"],
                        ["amount", "Amount", "right"],
                      ] as const
                    ).map(([col, lbl, align]) => (
                      <th
                        key={col}
                        onClick={() => toggleSort(col)}
                        className="cursor-pointer select-none border-b border-[#E4E2DC] bg-[#FAFAF8] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider"
                        style={{
                          textAlign: align,
                          color: sortBy === col ? C.coral : C.muted,
                        }}
                      >
                        {lbl}
                        {sortBy === col ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                      </th>
                    ))}
                    <th className="w-[90px] border-b border-[#E4E2DC] bg-[#FAFAF8] px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (
                    <tr
                      key={t.id}
                      className="border-b border-[#ECEAE5] transition-colors hover:bg-[#ECEAE5]"
                    >
                      <td className="px-4 py-3 text-xs text-[#6E6C66]">{t.date}</td>
                      <td className="px-4 py-3">
                        <div className="text-[13px] font-semibold text-[#1E1E1C]">
                          {t.description}
                        </div>
                        {t.note && (
                          <div className="mt-0.5 text-[11px] font-normal text-[#6E6C66]">
                            {t.note}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full border border-[#E4E2DC] bg-[#ECEAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#6E6C66]">
                          {t.category}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-right font-display text-sm font-bold"
                        style={{ color: t.amount >= 0 ? C.green : C.red }}
                      >
                        {t.amount >= 0 ? "+" : ""}
                        {fmtF(t.amount)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setEditTarget(t)}
                          className="mr-0.5 inline-flex items-center rounded-md p-1 hover:bg-[#ECEAE5]"
                        >
                          <Icon d={ICONS.edit} size={13} color={C.blue} />
                        </button>
                        <button
                          onClick={() => onDelete(t.id)}
                          className="inline-flex items-center rounded-md p-1 hover:bg-[#ECEAE5]"
                        >
                          <Icon d={ICONS.trash} size={13} color={C.red} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {transactions.length > 0 && !filtered.length && (
              <div className="p-5">
                <EmptyState message="No transactions match your search." />
              </div>
            )}
          </FinCard>
        )}
      </div>

      <TransactionDrawer
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        onSave={(updated) => {
          onUpdate(updated);
          setEditTarget(null);
        }}
        existing={editTarget}
        onDelete={(id) => {
          onDelete(id);
          setEditTarget(null);
        }}
      />
    </>
  );
}
