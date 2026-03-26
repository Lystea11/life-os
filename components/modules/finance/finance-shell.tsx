"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Transaction, FinancialGoal } from "@/types/finance";
import { C, DEFAULT_GOALS } from "./constants";
import { useIsMobile } from "./hooks";
import { Icon, ICONS } from "./icons";
import { DashboardView } from "./dashboard-view";
import { TransactionsView } from "./transactions-view";
import { CashFlowView } from "./cash-flow-view";
import { InvestingView } from "./investing-view";
import { AnalyticsView } from "./analytics-view";
import { SettingsView } from "./settings-view";
import { TransactionDrawer } from "./transaction-drawer";

type TabId = "dashboard" | "transactions" | "cashflow" | "investing" | "analytics" | "settings";

const TABS: { id: TabId; label: string; icon: string | string[] }[] = [
  { id: "dashboard", label: "Dashboard", icon: ICONS.grid },
  { id: "transactions", label: "Transactions", icon: ICONS.list },
  { id: "cashflow", label: "Cash Flow", icon: ICONS.flow },
  { id: "investing", label: "Investing", icon: ICONS.budget },
  { id: "analytics", label: "Analytics", icon: ICONS.chart },
  { id: "settings", label: "Settings", icon: ICONS.refresh },
];

export function FinanceShell() {
  const m = useIsMobile();
  const [tab, setTab] = useState<TabId>("dashboard");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [financialGoals, setFinancialGoals] = useState<FinancialGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  // Scroll to top on tab change
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [tab]);

  // ── Fetch data on mount ──
  useEffect(() => {
    (async () => {
      try {
        const [txRes, bgRes] = await Promise.all([
          fetch("/api/finance/transactions"),
          fetch("/api/finance/financial-goals"),
        ]);
        if (!txRes.ok || !bgRes.ok) throw new Error("Failed to load finance data");
        const txData: Transaction[] = await txRes.json();
        const bgData: FinancialGoal[] = await bgRes.json();
        setTransactions(txData);
        setFinancialGoals(bgData.length ? bgData : DEFAULT_GOALS);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Transaction CRUD ──
  const saveTransaction = useCallback(async (tx: Transaction, isEdit: boolean) => {
    const method = isEdit ? "PATCH" : "POST";
    const res = await fetch("/api/finance/transactions", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tx),
    });
    if (!res.ok) return;
    const saved: Transaction = await res.json();
    if (isEdit) {
      setTransactions((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
    } else {
      setTransactions((prev) => [saved, ...prev]);
    }
  }, []);

  const deleteTransaction = useCallback(async (id: string) => {
    const res = await fetch("/api/finance/transactions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    }
  }, []);

  const updateTransaction = useCallback(
    (tx: Transaction) => saveTransaction(tx, true),
    [saveTransaction]
  );

  // ── Financial goals ──
  const saveFinancialGoals = useCallback(async (goals: FinancialGoal[]) => {
    setFinancialGoals(goals);
    await fetch("/api/finance/financial-goals", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(goals),
    });
  }, []);

  // ── Import / Reset ──
  const handleImport = useCallback(
    async (parsed: { transactions?: Transaction[]; budget_goals?: FinancialGoal[] }) => {
      if (parsed.transactions) {
        // Delete all existing, then re-create
        for (const t of transactions) {
          await fetch("/api/finance/transactions", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: t.id }),
          });
        }
        for (const t of parsed.transactions) {
          await fetch("/api/finance/transactions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(t),
          });
        }
        setTransactions(parsed.transactions);
      }
      if (parsed.budget_goals) {
        await saveFinancialGoals(parsed.budget_goals);
      }
    },
    [transactions, saveFinancialGoals]
  );

  const handleReset = useCallback(async () => {
    for (const t of transactions) {
      await fetch("/api/finance/transactions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: t.id }),
      });
    }
    setTransactions([]);
  }, [transactions]);

  // ── Loading / Error states ──
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ background: C.coral }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
            <polyline points="17 6 23 6 23 12" />
          </svg>
        </div>
        <div className="text-sm text-[#6E6C66]">Loading FinanceOS…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <div className="text-3xl">⚠️</div>
        <div className="text-base font-bold text-[#1E1E1C]">Could not load data</div>
        <div className="max-w-[400px] text-[13px] text-[#6E6C66]">{error}</div>
      </div>
    );
  }

  // ── Tab navigation ──
  const MOBILE_TABS = TABS.filter((t) => t.id !== "settings");

  return (
    <div className="flex flex-col">
      {/* ── Desktop tab bar ── */}
      {!m && (
        <div className="mb-5 flex items-center gap-1 border-b border-[#E4E2DC] pb-3">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors"
                style={{
                  background: active ? C.coralLight : "transparent",
                  color: active ? C.coralDark : C.muted,
                }}
              >
                <Icon d={t.icon} size={15} color={active ? C.coral : C.muted} />
                {t.label}
              </button>
            );
          })}
          <button
            onClick={() => setDrawerOpen(true)}
            className="ml-auto flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-bold text-white"
            style={{ background: C.coral }}
          >
            <Icon d={ICONS.plus} size={14} color="white" />
            Add Transaction
          </button>
        </div>
      )}

      {/* ── Mobile header + settings ── */}
      {m && (
        <div className="mb-3 flex items-center justify-between">
          <div className="font-display text-lg font-bold text-[#1E1E1C]">
            {TABS.find((t) => t.id === tab)?.label ?? "Finance"}
          </div>
          <button
            onClick={() => setTab("settings")}
            className="rounded-lg p-2"
            style={{
              background: tab === "settings" ? C.coralLight : "transparent",
            }}
          >
            <Icon d={ICONS.refresh} size={18} color={tab === "settings" ? C.coral : C.muted} />
          </button>
        </div>
      )}

      {/* ── Content ── */}
      <div ref={mainRef} className="flex-1 overflow-y-auto pb-20 md:pb-0">
        {tab === "dashboard" && <DashboardView transactions={transactions} />}
        {tab === "transactions" && (
          <TransactionsView
            transactions={transactions}
            onUpdate={updateTransaction}
            onDelete={deleteTransaction}
            onAddClick={() => setDrawerOpen(true)}
          />
        )}
        {tab === "cashflow" && <CashFlowView transactions={transactions} />}
        {tab === "investing" && (
          <InvestingView
            transactions={transactions}
            financialGoals={financialGoals}
            onSaveGoals={saveFinancialGoals}
          />
        )}
        {tab === "analytics" && <AnalyticsView transactions={transactions} />}
        {tab === "settings" && (
          <SettingsView
            transactions={transactions}
            budgetGoals={financialGoals}
            onImport={handleImport}
            onReset={handleReset}
          />
        )}
      </div>

      {/* ── Mobile bottom tab bar ── */}
      {m && (
        <>
          {/* FAB */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="fixed right-4 z-[80] flex h-[52px] w-[52px] items-center justify-center rounded-2xl"
            style={{
              bottom: "calc(72px + env(safe-area-inset-bottom, 0px))",
              background: C.coral,
              boxShadow: `0 6px 24px ${C.coral}50, 0 2px 8px rgba(0,0,0,0.2)`,
            }}
          >
            <Icon d={ICONS.plus} size={22} color="white" />
          </button>

          {/* Tab bar */}
          <nav
            className="fixed bottom-0 left-0 right-0 z-[90] flex items-stretch justify-around border-t border-[#E4E2DC]"
            style={{
              background: "rgba(255,255,255,0.92)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              paddingBottom: "env(safe-area-inset-bottom, 0px)",
            }}
          >
            {MOBILE_TABS.map((n) => {
              const active = tab === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className="relative flex flex-1 flex-col items-center justify-center gap-0.5 border-none bg-transparent px-1 pb-2 pt-2.5"
                >
                  {active && (
                    <div
                      className="absolute left-1/2 top-0 h-[3px] w-6 -translate-x-1/2 rounded-b"
                      style={{ background: C.coral }}
                    />
                  )}
                  <Icon d={n.icon} size={20} color={active ? C.coral : C.muted} />
                  <span
                    className="text-[10px] tracking-tight"
                    style={{
                      fontWeight: active ? 700 : 500,
                      color: active ? C.coral : C.muted,
                    }}
                  >
                    {n.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </>
      )}

      <TransactionDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSave={saveTransaction}
        existing={null}
      />
    </div>
  );
}
