"use client";

import { useState } from "react";
import type { Transaction, FinancialGoal } from "@/types/finance";
import { C } from "./constants";
import { getCur } from "./utils";
import { useIsMobile } from "./hooks";
import { Icon, ICONS } from "./icons";
import { SectionHead, FinCard, CardTitle } from "./ui";

interface Props {
  transactions: Transaction[];
  budgetGoals: FinancialGoal[];
  onImport: (parsed: { transactions?: Transaction[]; budget_goals?: FinancialGoal[] }) => void;
  onReset: () => void;
}

export function SettingsView({ transactions, budgetGoals, onImport, onReset }: Props) {
  const m = useIsMobile();
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState("");

  const handleExport = () => {
    const payload = {
      schema_version: "1.0",
      currency: getCur(),
      exported_at: new Date().toISOString(),
      budget_goals: budgetGoals,
      transactions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `financeOS-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (!Array.isArray(parsed.transactions))
          throw new Error("Invalid format: missing transactions array");
        onImport(parsed);
        setImportError("");
      } catch (err) {
        setImportError(`Import failed: ${err instanceof Error ? err.message : String(err)}`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const dataStats = {
    transactions: transactions.length,
    income: transactions.filter((t) => t.type === "income").length,
    expense: transactions.filter((t) => t.type === "expense").length,
    dateRange: transactions.length
      ? `${[...transactions].sort((a, b) => a.date.localeCompare(b.date))[0].date} → ${
          [...transactions].sort((a, b) => b.date.localeCompare(a.date))[0].date
        }`
      : "—",
  };

  return (
    <div className="flex flex-col gap-5">
      <SectionHead title="Settings" sub="Data management and export" />

      {/* Schema info */}
      <FinCard>
        <CardTitle>Data Schema</CardTitle>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-4">
          <div>
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#6E6C66]">
              Transaction Fields
            </div>
            {[
              ["id", "string (UUID v4)"],
              ["date", "string (YYYY-MM-DD)"],
              ["description", "string"],
              ["category", "string"],
              ["amount", "number (+ income / − expense)"],
              ["type", "'income' | 'expense'"],
              ["note", "string (optional)"],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex gap-3 border-b border-[#ECEAE5] py-1.5 text-[13px]"
              >
                <span className="min-w-[110px] font-mono" style={{ color: C.coral }}>
                  {k}
                </span>
                <span className="text-[#6E6C66]">{v}</span>
              </div>
            ))}
          </div>
          <div>
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#6E6C66]">
              Current Data Stats
            </div>
            {[
              ["Total Transactions", dataStats.transactions],
              ["Income Records", dataStats.income],
              ["Expense Records", dataStats.expense],
              ["Date Range", dataStats.dateRange],
              ["Schema Version", "1.0"],
              ["Storage", "Supabase"],
            ].map(([k, v]) => (
              <div
                key={k as string}
                className="flex justify-between border-b border-[#ECEAE5] py-1.5 text-[13px]"
              >
                <span className="text-[#6E6C66]">{k}</span>
                <span className="font-semibold text-[#1E1E1C]">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </FinCard>

      {/* JSON reference */}
      <FinCard>
        <CardTitle>data.json Format Reference</CardTitle>
        <pre className="m-0 overflow-auto rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] p-4 font-mono text-xs leading-relaxed text-[#3C3B38]">
          {`{
  "schema_version": "1.0",
  "currency": "USD",
  "budget_goals": [
    { "category": "Housing", "budget": 1600 }
  ],
  "transactions": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "date": "2025-01-05",
      "description": "Monthly Salary",
      "category": "Salary",
      "amount": 5800,
      "type": "income",
      "note": ""
    }
  ]
}`}
        </pre>
      </FinCard>

      {/* Actions */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3 md:gap-3.5">
        <FinCard className="!p-5">
          <div className="mb-1.5 text-sm font-bold text-[#1E1E1C]">Export Data</div>
          <div className="mb-4 text-[13px] leading-relaxed text-[#6E6C66]">
            Download all transactions and budget goals as a JSON file.
          </div>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] px-4 py-2.5 text-[13px] font-semibold text-[#1E1E1C]"
          >
            <Icon d={ICONS.download} size={14} />
            Download JSON
          </button>
        </FinCard>

        <FinCard className="!p-5">
          <div className="mb-1.5 text-sm font-bold text-[#1E1E1C]">Import Data</div>
          <div className="mb-4 text-[13px] leading-relaxed text-[#6E6C66]">
            Load transactions from a JSON file. Replaces all current data.
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] px-4 py-2.5 text-[13px] font-semibold text-[#1E1E1C]">
            <Icon d={ICONS.upload} size={14} />
            Load JSON
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
          {importError && (
            <div className="mt-2 text-[11px]" style={{ color: C.red }}>
              {importError}
            </div>
          )}
        </FinCard>

        <FinCard className="!p-5">
          <div className="mb-1.5 text-sm font-bold" style={{ color: C.red }}>
            Reset Data
          </div>
          <div className="mb-4 text-[13px] leading-relaxed text-[#6E6C66]">
            Clear all transactions. Budget goals are preserved.
          </div>
          {confirmReset ? (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="rounded-lg px-3.5 py-2.5 text-xs font-bold text-white"
                style={{ background: C.red }}
              >
                Yes, clear all
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] px-3.5 py-2.5 text-xs font-semibold text-[#3C3B38]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold"
              style={{ background: C.redBg, color: C.red, border: `1px solid ${C.redBg}` }}
            >
              <Icon d={ICONS.trash} size={14} color={C.red} />
              Reset Transactions
            </button>
          )}
        </FinCard>
      </div>
    </div>
  );
}
