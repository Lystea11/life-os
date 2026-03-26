"use client";

import { useState } from "react";
import type { CollegeDeadline, DeadlineType } from "@/types/college";
import { K, DEADLINE_TYPE_LABELS, DEADLINE_TYPE_COLORS } from "./constants";

interface Props {
  collegeId: string;
  deadlines: CollegeDeadline[];
  onAdd: (d: { college_id: string; type: DeadlineType; deadline_date: string; notes: string | null }) => void;
  onDelete: (id: string) => void;
}

function daysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function urgencyColor(days: number): string {
  if (days < 0) return K.red;
  if (days <= 30) return K.amber;
  return K.green;
}

export function DeadlinesTab({ collegeId, deadlines, onAdd, onDelete }: Props) {
  const myDeadlines = deadlines
    .filter((d) => d.college_id === collegeId)
    .sort((a, b) => a.deadline_date.localeCompare(b.deadline_date));

  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<DeadlineType>("rd");
  const [formDate, setFormDate] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const handleAdd = () => {
    if (!formDate) return;
    onAdd({ college_id: collegeId, type: formType, deadline_date: formDate, notes: formNotes || null });
    setShowForm(false);
    setFormDate("");
    setFormNotes("");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-[13px] font-bold text-[#1E1E1C]">Deadlines</div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold text-white"
            style={{ background: K.indigo }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14" /><path d="M5 12h14" />
            </svg>
            Add
          </button>
        )}
      </div>

      {/* Add form */}
      {showForm && (
        <div className="flex flex-col gap-3 rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] p-4">
          <div className="flex gap-2">
            <select
              value={formType}
              onChange={(e) => setFormType(e.target.value as DeadlineType)}
              className="rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-3 py-2 text-[12px] text-[#3C3B38] outline-none"
            >
              <option value="ea">EA</option>
              <option value="ed">ED</option>
              <option value="rd">RD</option>
              <option value="scholarship">Scholarship</option>
            </select>
            <input
              type="date"
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              className="flex-1 rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-3 py-2 text-[12px] text-[#3C3B38] outline-none"
            />
          </div>
          <input
            value={formNotes}
            onChange={(e) => setFormNotes(e.target.value)}
            placeholder="Notes (optional)"
            className="rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-3 py-2 text-[12px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setShowForm(false)}
              className="flex-1 rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] py-2 text-[12px] font-semibold text-[#3C3B38]"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              className="flex-1 rounded-lg py-2 text-[12px] font-bold text-white"
              style={{ background: K.indigo }}
            >
              Add Deadline
            </button>
          </div>
        </div>
      )}

      {/* Deadline list */}
      {myDeadlines.length > 0 ? (
        <div className="flex flex-col gap-2">
          {myDeadlines.map((d) => {
            const days = daysUntil(d.deadline_date);
            const color = urgencyColor(days);
            const typeColor = DEADLINE_TYPE_COLORS[d.type];

            return (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                    style={{ background: `${typeColor}20`, color: typeColor, border: `1px solid ${typeColor}40` }}
                  >
                    {DEADLINE_TYPE_LABELS[d.type]}
                  </span>
                  <div>
                    <div className="text-[13px] font-medium text-[#3C3B38]">{d.deadline_date}</div>
                    {d.notes && <div className="mt-0.5 text-[11px] text-[#6E6C66]">{d.notes}</div>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-bold" style={{ color }}>
                    {days < 0 ? `${Math.abs(days)}d overdue` : days === 0 ? "Today" : `${days}d left`}
                  </span>
                  <button
                    onClick={() => onDelete(d.id)}
                    className="rounded-md p-1 text-[#AEABA5] hover:text-[#A06060]"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M18 6L6 18" /><path d="M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        !showForm && (
          <div className="flex flex-col items-center justify-center py-12 text-center text-[#6E6C66]">
            <div className="mb-3 text-4xl opacity-40">📅</div>
            <div className="text-sm font-semibold text-[#3C3B38]">No deadlines yet</div>
            <div className="mt-1 text-[13px]">Click + to add a deadline.</div>
          </div>
        )
      )}
    </div>
  );
}
