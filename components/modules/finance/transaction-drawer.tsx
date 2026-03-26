"use client";

import { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import type { Transaction } from "@/types/finance";
import { C, EXPENSE_CATS, INCOME_CATS, INVESTING_CATS } from "./constants";
import { sym, fmt, getCur } from "./utils";
import { useIsMobile } from "./hooks";
import { Icon, ICONS } from "./icons";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (tx: Transaction, isEdit: boolean) => void;
  existing: Transaction | null;
  onDelete?: (id: string) => void;
}

interface FormState {
  date: string;
  description: string;
  category: string;
  amount: string;
  type: "income" | "expense" | "investment";
  note: string;
}

const blankForm = (): FormState => ({
  date: new Date().toISOString().slice(0, 10),
  description: "",
  category: "Food",
  amount: "",
  type: "expense",
  note: "",
});

export function TransactionDrawer({ open, onClose, onSave, existing, onDelete }: Props) {
  const m = useIsMobile();
  const isEdit = Boolean(existing);

  const [form, setForm] = useState(blankForm());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (open) {
      setErrors({});
      setSuccess(false);
      if (existing) {
        setForm({ ...existing, amount: String(Math.abs(existing.amount)) } as FormState);
      } else {
        setForm(blankForm());
      }
    }
  }, [open, existing]);

  const set = (k: string, v: string) => {
    setErrors((e) => ({ ...e, [k]: undefined as unknown as string }));
    setForm((f) => {
      let cat = f.category;
      if (k === "type") {
        if (v === "income") cat = "Allowance";
        else if (v === "investment") cat = "S&P 500";
        else cat = "Food";
      }
      return { ...f, [k]: v, category: cat };
    });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.description.trim()) e.description = "Description is required";
    if (!form.amount || isNaN(+form.amount) || +form.amount <= 0)
      e.amount = "Enter a valid positive amount";
    if (!form.date) e.date = "Date is required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    const tx: Transaction = {
      id: isEdit && existing ? existing.id : uuidv4(),
      date: form.date,
      description: form.description.trim(),
      category: form.category,
      amount:
        form.type === "income"
          ? +Math.abs(+form.amount)
          : -Math.abs(+form.amount),
      type: form.type,
      note: form.note.trim(),
    };
    onSave(tx, isEdit);
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      if (!isEdit) setForm(blankForm());
    }, 1500);
  };

  const cats = 
    form.type === "income" ? INCOME_CATS : 
    form.type === "investment" ? INVESTING_CATS : 
    EXPENSE_CATS;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        style={{
          opacity: open ? 1 : 0,
          pointerEvents: open ? "all" : "none",
        }}
      />

      {/* Drawer */}
      <div
        className="fixed z-[201] flex flex-col bg-[#FFFFFF]"
        style={
          m
            ? {
                bottom: 0,
                left: 0,
                right: 0,
                height: "92dvh",
                borderRadius: "20px 20px 0 0",
                transform: open ? "translateY(0)" : "translateY(100%)",
                transition: "transform 0.35s cubic-bezier(0.32,0,0.17,1)",
                boxShadow: "0 -12px 50px rgba(0,0,0,0.4)",
              }
            : {
                top: 0,
                right: 0,
                height: "100%",
                width: 500,
                transform: open ? "translateX(0)" : "translateX(100%)",
                transition: "transform 0.32s cubic-bezier(0.32,0,0.17,1)",
                boxShadow: "-12px 0 50px rgba(0,0,0,0.3)",
              }
        }
      >
        {/* Drag handle (mobile) */}
        {m && (
          <div className="flex justify-center pt-2.5">
            <div className="h-1 w-9 rounded-full bg-[#E4E2DC]" />
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E4E2DC] px-5 pb-3.5 pt-4 md:px-8 md:pb-5 md:pt-7">
          <div>
            <div className="font-display text-xl font-bold text-[#1E1E1C]">
              {isEdit ? "Edit Transaction" : "New Transaction"}
            </div>
            <div className="mt-0.5 text-[13px] text-[#6E6C66]">
              {isEdit ? "Update this entry" : "Record an income or expense"}
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-[#6E6C66] hover:text-[#1E1E1C]"
          >
            <Icon d={ICONS.x} size={17} />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5 md:gap-5 md:px-8 md:py-7">
          {/* Type toggle */}
          <FieldLabel label="Type">
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["expense", "Expense", "Pay"],
                  ["income", "Income", "Get"],
                  ["investment", "Invest", "Stake"],
                ] as const
              ).map(([v, l, sub]) => (
                <button
                  key={v}
                  onClick={() => set("type", v)}
                  className="rounded-lg border-[1.5px] p-2 text-left transition-colors"
                  style={{
                    borderColor: form.type === v ? C.coral : C.border,
                    background: form.type === v ? C.coralLight : "transparent",
                    color: form.type === v ? C.coralDark : C.inkMid,
                  }}
                >
                  <div className="text-[12px] font-bold">{l}</div>
                  <div
                    className="mt-0.5 text-[9px]"
                    style={{ color: form.type === v ? C.coral : C.muted }}
                  >
                    {sub}
                  </div>
                </button>
              ))}
            </div>
          </FieldLabel>

          {/* Description */}
          <FieldLabel label="Description" error={errors.description}>
            <input
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="e.g. Monthly rent, Freelance invoice…"
              className="w-full rounded-lg border-[1.5px] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
              style={{ borderColor: errors.description ? C.red : C.border }}
            />
          </FieldLabel>

          {/* Amount + Date */}
          <div className="grid grid-cols-2 gap-4">
            <FieldLabel label={`Amount (${getCur()})`} error={errors.amount}>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-[#6E6C66]">
                  {sym()}
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => set("amount", e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border-[1.5px] bg-[#ECEAE5] py-2.5 pl-7 pr-3.5 text-sm text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
                  style={{ borderColor: errors.amount ? C.red : C.border }}
                />
              </div>
            </FieldLabel>
            <FieldLabel label="Date" error={errors.date}>
              <input
                type="date"
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
                className="w-full rounded-lg border-[1.5px] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none"
                style={{ borderColor: errors.date ? C.red : C.border }}
              />
            </FieldLabel>
          </div>

          {/* Category */}
          <FieldLabel label="Category">
            <div className="grid grid-cols-2 gap-1.5 md:grid-cols-3">
              {cats.map((cat) => (
                <button
                  key={cat}
                  onClick={() => set("category", cat)}
                  className="rounded-lg border-[1.5px] px-1.5 py-2 text-xs font-semibold transition-colors"
                  style={{
                    borderColor: form.category === cat ? C.coral : C.border,
                    background: form.category === cat ? C.coralLight : "transparent",
                    color: form.category === cat ? C.coralDark : C.inkMid,
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </FieldLabel>

          {/* Note */}
          <FieldLabel label="Note" hint="Optional">
            <textarea
              value={form.note}
              onChange={(e) => set("note", e.target.value)}
              placeholder="Any additional context…"
              rows={3}
              className="w-full resize-y rounded-lg border-[1.5px] border-[#E4E2DC] bg-[#ECEAE5] px-3.5 py-2.5 text-sm leading-relaxed text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
            />
          </FieldLabel>

          {/* Preview */}
          {form.description && +form.amount > 0 && (
            <div className="flex items-center justify-between rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] p-3.5">
              <div>
                <div className="text-[13px] font-semibold text-[#1E1E1C]">
                  {form.description}
                </div>
                <div className="mt-0.5 text-[11px] text-[#6E6C66]">
                  {form.date} · {form.category}
                </div>
              </div>
              <div
                className="font-display text-base font-bold"
                style={{ color: form.type === "income" ? C.green : form.type === "investment" ? C.blue : C.red }}
              >
                {form.type === "income" ? "+" : "-"}
                {fmt(+form.amount || 0)}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2.5 border-t border-[#E4E2DC] px-5 py-4 md:px-8 md:py-5">
          <div className="flex gap-2.5">
            <button
              onClick={onClose}
              className="flex-1 rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] py-3 text-sm font-semibold text-[#3C3B38]"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="flex flex-[2] items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold text-white transition-colors"
              style={{ background: success ? C.green : C.coral }}
            >
              {success ? (
                <>
                  <Icon d={ICONS.check} size={15} color="white" />
                  {isEdit ? "Saved!" : "Transaction Added!"}
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Add Transaction"
              )}
            </button>
          </div>
          {isEdit && onDelete && existing && (
            <button
              onClick={() => {
                onDelete(existing.id);
                onClose();
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg py-2.5 text-[13px] font-semibold"
              style={{ background: C.redBg, color: C.red, border: `1px solid ${C.redBg}` }}
            >
              <Icon d={ICONS.trash} size={14} color={C.red} />
              Delete Transaction
            </button>
          )}
        </div>
      </div>
    </>
  );
}

/* ─── Field wrapper ──────────────────────────────────────────────────────── */
function FieldLabel({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label className="text-xs font-semibold uppercase tracking-wide text-[#6E6C66]">
          {label}
        </label>
        {hint && <span className="text-[11px] text-[#6E6C66]">{hint}</span>}
      </div>
      {children}
      {error && <span className="text-[11px]" style={{ color: C.red }}>{error}</span>}
    </div>
  );
}
