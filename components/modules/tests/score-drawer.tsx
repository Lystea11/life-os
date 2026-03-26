"use client";

import { useState, useEffect } from "react";
import type { TestType, TestScore } from "@/types/tests";
import { T, TEST_PRESETS } from "./constants";
import { useIsMobile } from "@/components/modules/finance/hooks";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (score: Omit<TestScore, "id" | "source">) => void;
  testTypes: TestType[];
  activeTestTypeId: string | null;
}

interface FormState {
  test_type_id: string;
  subject_area: string;
  score: string;
  max_score: string;
  date: string;
  notes: string;
}

const blankForm = (testTypeId: string | null): FormState => ({
  test_type_id: testTypeId ?? "",
  subject_area: "",
  score: "",
  max_score: "",
  date: new Date().toISOString().slice(0, 10),
  notes: "",
});

export function ScoreDrawer({ open, onClose, onSave, testTypes, activeTestTypeId }: Props) {
  const m = useIsMobile();
  const [form, setForm] = useState(blankForm(activeTestTypeId));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (open) {
      setErrors({});
      setSuccess(false);
      setForm(blankForm(activeTestTypeId));
    }
  }, [open, activeTestTypeId]);

  // Auto-fill max_score from preset when test type changes
  useEffect(() => {
    if (!form.test_type_id) return;
    const tt = testTypes.find((t) => t.id === form.test_type_id);
    if (!tt) return;
    const preset = TEST_PRESETS.find((p) => tt.name.startsWith(p.name));
    if (preset && !form.max_score) {
      setForm((f) => ({ ...f, max_score: String(preset.maxScore) }));
    }
  }, [form.test_type_id, testTypes, form.max_score]);

  const set = (k: string, v: string) => {
    setErrors((e) => ({ ...e, [k]: undefined as unknown as string }));
    setForm((f) => ({ ...f, [k]: v }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.test_type_id) e.test_type_id = "Select a test type";
    if (!form.score || isNaN(+form.score) || +form.score < 0)
      e.score = "Enter a valid score";
    if (!form.max_score || isNaN(+form.max_score) || +form.max_score <= 0)
      e.max_score = "Enter a valid max score";
    if (!form.date) e.date = "Date is required";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    onSave({
      test_type_id: form.test_type_id,
      subject_area: form.subject_area.trim() || null,
      score: +form.score,
      max_score: +form.max_score,
      date: form.date,
      notes: form.notes.trim(),
    });
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setForm(blankForm(activeTestTypeId));
      onClose();
    }, 1200);
  };

  const standardizedTypes = testTypes.filter((t) => t.category === "standardized");

  // Get subject area suggestions from preset
  const selectedType = testTypes.find((t) => t.id === form.test_type_id);
  const preset = selectedType
    ? TEST_PRESETS.find((p) => selectedType.name.startsWith(p.name))
    : null;
  const subjectSuggestions = preset?.subjectAreas ?? [];

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        style={{ opacity: open ? 1 : 0, pointerEvents: open ? "all" : "none" }}
      />

      <div
        className="fixed z-[201] flex flex-col bg-[#FAFAF8]"
        style={
          m
            ? {
                bottom: 0, left: 0, right: 0, height: "92dvh",
                borderRadius: "20px 20px 0 0",
                transform: open ? "translateY(0)" : "translateY(100%)",
                transition: "transform 0.35s cubic-bezier(0.32,0,0.17,1)",
                boxShadow: "0 -12px 50px rgba(0,0,0,0.4)",
              }
            : {
                top: 0, right: 0, height: "100%", width: 500,
                transform: open ? "translateX(0)" : "translateX(100%)",
                transition: "transform 0.32s cubic-bezier(0.32,0,0.17,1)",
                boxShadow: "-12px 0 50px rgba(0,0,0,0.3)",
              }
        }
      >
        {m && (
          <div className="flex justify-center pt-2.5">
            <div className="h-1 w-9 rounded-full bg-[#E4E2DC]" />
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E4E2DC] px-5 pb-3.5 pt-4 md:px-8 md:pb-5 md:pt-7">
          <div>
            <div className="font-display text-xl font-bold text-[#1E1E1C]">Add Score</div>
            <div className="mt-0.5 text-[13px] text-[#6E6C66]">Record a test result</div>
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 text-[#6E6C66] hover:text-[#1E1E1C]">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M18 6L6 18" /><path d="M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5 md:gap-5 md:px-8 md:py-7">
          {/* Test Type */}
          <FieldLabel label="Test Type" error={errors.test_type_id}>
            <select
              value={form.test_type_id}
              onChange={(e) => set("test_type_id", e.target.value)}
              className="w-full rounded-lg border-[1.5px] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none"
              style={{ borderColor: errors.test_type_id ? T.red : T.border }}
            >
              <option value="">Select test type…</option>
              {standardizedTypes.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </FieldLabel>

          {/* Subject Area */}
          <FieldLabel label="Subject Area" hint="Optional">
            {subjectSuggestions.length > 0 ? (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {subjectSuggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => set("subject_area", s)}
                      className="rounded-lg border-[1.5px] px-2.5 py-1.5 text-xs font-semibold transition-colors"
                      style={{
                        borderColor: form.subject_area === s ? T.teal : T.border,
                        background: form.subject_area === s ? T.tealLight : "transparent",
                        color: form.subject_area === s ? T.tealDark : T.muted,
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <input
                  value={form.subject_area}
                  onChange={(e) => set("subject_area", e.target.value)}
                  placeholder="Or type custom…"
                  className="w-full rounded-lg border-[1.5px] border-[#E4E2DC] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
                />
              </div>
            ) : (
              <input
                value={form.subject_area}
                onChange={(e) => set("subject_area", e.target.value)}
                placeholder="e.g. Math, Reading…"
                className="w-full rounded-lg border-[1.5px] border-[#E4E2DC] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
              />
            )}
          </FieldLabel>

          {/* Score + Max Score */}
          <div className="grid grid-cols-2 gap-4">
            <FieldLabel label="Score" error={errors.score}>
              <input
                type="number" min="0" step="1"
                value={form.score}
                onChange={(e) => set("score", e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border-[1.5px] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
                style={{ borderColor: errors.score ? T.red : T.border }}
              />
            </FieldLabel>
            <FieldLabel label="Max Score" error={errors.max_score}>
              <input
                type="number" min="1" step="1"
                value={form.max_score}
                onChange={(e) => set("max_score", e.target.value)}
                placeholder="0"
                className="w-full rounded-lg border-[1.5px] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
                style={{ borderColor: errors.max_score ? T.red : T.border }}
              />
            </FieldLabel>
          </div>

          {/* Date */}
          <FieldLabel label="Date" error={errors.date}>
            <input
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              className="w-full rounded-lg border-[1.5px] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none"
              style={{ borderColor: errors.date ? T.red : T.border }}
            />
          </FieldLabel>

          {/* Notes */}
          <FieldLabel label="Notes" hint="Optional">
            <textarea
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Any additional context…"
              rows={3}
              className="w-full resize-y rounded-lg border-[1.5px] border-[#E4E2DC] bg-[#ECEAE5] px-3.5 py-2.5 text-sm leading-relaxed text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
            />
          </FieldLabel>

          {/* Preview */}
          {form.score && +form.max_score > 0 && (
            <div className="flex items-center justify-between rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] p-3.5">
              <div>
                <div className="text-[13px] font-semibold text-[#1E1E1C]">
                  {selectedType?.name ?? "Test"}{form.subject_area ? ` — ${form.subject_area}` : ""}
                </div>
                <div className="mt-0.5 text-[11px] text-[#6E6C66]">{form.date}</div>
              </div>
              <div className="font-display text-base font-bold" style={{ color: T.teal }}>
                {form.score}/{form.max_score}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-2.5 border-t border-[#E4E2DC] px-5 py-4 md:px-8 md:py-5">
          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] py-3 text-sm font-semibold text-[#3C3B38]"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex flex-[2] items-center justify-center gap-2 rounded-lg py-3 text-sm font-bold text-white transition-colors"
            style={{ background: success ? T.green : T.teal }}
          >
            {success ? "Score Added!" : "Add Score"}
          </button>
        </div>
      </div>
    </>
  );
}

function FieldLabel({
  label, error, hint, children,
}: {
  label: string; error?: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label className="text-xs font-semibold uppercase tracking-wide text-[#6E6C66]">{label}</label>
        {hint && <span className="text-[11px] text-[#6E6C66]">{hint}</span>}
      </div>
      {children}
      {error && <span className="text-[11px]" style={{ color: T.red }}>{error}</span>}
    </div>
  );
}
