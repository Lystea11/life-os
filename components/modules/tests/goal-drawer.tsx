"use client";

import { useState, useEffect } from "react";
import type { TestGoal } from "@/types/tests";
import { T } from "./constants";
import { useIsMobile } from "@/components/modules/finance/hooks";

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (goal: { test_type_id: string; target_score: number; target_date: string | null }) => void;
  testTypeId: string | null;
  testTypeName: string;
  existingGoal: TestGoal | null;
  bestScore: number;
}

export function GoalDrawer({ open, onClose, onSave, testTypeId, testTypeName, existingGoal, bestScore }: Props) {
  const m = useIsMobile();
  const [targetScore, setTargetScore] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (open) {
      setErrors({});
      setSuccess(false);
      if (existingGoal) {
        setTargetScore(String(existingGoal.target_score));
        setTargetDate(existingGoal.target_date ?? "");
      } else {
        setTargetScore("");
        setTargetDate("");
      }
    }
  }, [open, existingGoal]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!targetScore || isNaN(+targetScore) || +targetScore <= 0)
      e.targetScore = "Enter a valid target score";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    if (!testTypeId) return;
    onSave({
      test_type_id: testTypeId,
      target_score: +targetScore,
      target_date: targetDate || null,
    });
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      onClose();
    }, 1200);
  };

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
            <div className="font-display text-xl font-bold text-[#1E1E1C]">
              {existingGoal ? "Edit Goal" : "Set Goal"}
            </div>
            <div className="mt-0.5 text-[13px] text-[#6E6C66]">
              Target score for {testTypeName}
            </div>
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 text-[#6E6C66] hover:text-[#1E1E1C]">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M18 6L6 18" /><path d="M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5 md:gap-5 md:px-8 md:py-7">
          {/* Current best context */}
          {bestScore > 0 && (
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6E6C66]">Current Best</div>
              <div className="mt-1 font-display text-lg font-bold text-[#1E1E1C]">{bestScore}</div>
            </div>
          )}

          {/* Target Score */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-[#6E6C66]">Target Score</label>
            <input
              type="number" min="1" step="1"
              value={targetScore}
              onChange={(e) => {
                setErrors((prev) => ({ ...prev, targetScore: undefined as unknown as string }));
                setTargetScore(e.target.value);
              }}
              placeholder="0"
              className="w-full rounded-lg border-[1.5px] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
              style={{ borderColor: errors.targetScore ? T.red : T.border }}
            />
            {errors.targetScore && <span className="text-[11px]" style={{ color: T.red }}>{errors.targetScore}</span>}
          </div>

          {/* Target Date */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-[#6E6C66]">Target Date</label>
              <span className="text-[11px] text-[#6E6C66]">Optional</span>
            </div>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-lg border-[1.5px] border-[#E4E2DC] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none"
            />
          </div>

          {/* Preview */}
          {targetScore && +targetScore > 0 && (
            <div className="rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] p-3.5">
              <div className="text-[13px] font-semibold" style={{ color: T.teal }}>
                Reach {targetScore}{targetDate ? ` by ${targetDate}` : ""}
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
            {success ? "Goal Saved!" : existingGoal ? "Update Goal" : "Set Goal"}
          </button>
        </div>
      </div>
    </>
  );
}
