"use client";

import { useState, useEffect } from "react";
import { S } from "./constants";
import { useIsMobile } from "@/components/modules/finance/hooks";

export interface ScheduleEvent {
  id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  all_day: boolean;
  source: "notion" | "manual" | "google";
  notion_page_id: string | null;
  color: string | null;
}

export interface SlotDefaults {
  date: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (ev: Omit<ScheduleEvent, "id" | "source" | "notion_page_id">, isEdit: boolean) => void;
  onDelete?: (id: string) => void;
  existing: ScheduleEvent | null;
  defaults?: SlotDefaults | null;
}

interface FormState {
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string;
}

const blankForm = (): FormState => ({
  title: "",
  description: "",
  date: new Date().toISOString().slice(0, 10),
  startTime: "09:00",
  endTime: "10:00",
  allDay: false,
  color: "",
});

const COLORS = [
  { name: "Default", value: "" },
  { name: "Blue", value: "#5A7FA8" },
  { name: "Sage", value: "#4A7C6F" },
  { name: "Clay", value: "#A06060" },
  { name: "Walnut", value: "#8C7355" },
  { name: "Purple", value: "#7B6B8A" },
  { name: "Rose", value: "#8C6070" },
  { name: "Teal", value: "#5A8FA0" },
];

export function EventDrawer({ open, onClose, onSave, onDelete, existing, defaults }: Props) {
  const m = useIsMobile();
  const isEdit = Boolean(existing);
  const isReadOnly = existing?.source === "notion" || existing?.source === "google";

  const [form, setForm] = useState(blankForm());
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setErrors({});
      if (existing) {
        const start = new Date(existing.start_time);
        const end = new Date(existing.end_time);
        setForm({
          title: existing.title,
          description: existing.description || "",
          date: start.toISOString().slice(0, 10),
          startTime: existing.all_day ? "09:00" : `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
          endTime: existing.all_day ? "10:00" : `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`,
          allDay: existing.all_day,
          color: existing.color || "",
        });
      } else if (defaults) {
        setForm({
          ...blankForm(),
          date: defaults.date,
          startTime: defaults.startTime,
          endTime: defaults.endTime,
          allDay: defaults.allDay,
        });
      } else {
        setForm(blankForm());
      }
    }
  }, [open, existing, defaults]);

  const set = (k: string, v: string | boolean) => {
    setErrors((e) => ({ ...e, [k]: undefined as unknown as string }));
    setForm((f) => ({ ...f, [k]: v }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.date) e.date = "Date is required";
    if (!form.allDay && form.startTime >= form.endTime) e.endTime = "End must be after start";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    const startTime = form.allDay
      ? `${form.date}T00:00:00Z`
      : `${form.date}T${form.startTime}:00`;
    const endTime = form.allDay
      ? `${form.date}T23:59:59Z`
      : `${form.date}T${form.endTime}:00`;

    onSave(
      {
        title: form.title.trim(),
        description: form.description.trim() || null,
        start_time: startTime,
        end_time: endTime,
        all_day: form.allDay,
        color: form.color || null,
      },
      isEdit,
    );
    if (!isEdit) setForm(blankForm());
    onClose();
  };

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        style={{ opacity: open ? 1 : 0, pointerEvents: open ? "all" : "none" }}
      />
      <div
        className="fixed z-[201] flex flex-col bg-[#FFFFFF]"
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
                top: 0, right: 0, height: "100%", width: 480,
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
            <div className="text-xl font-bold text-[#1E1E1C]">
              {existing?.source === "google"
                ? "Google Calendar Event"
                : existing?.source === "notion"
                  ? "Notion Event"
                  : isEdit ? "Edit Event" : "New Event"}
            </div>
            <div className="mt-0.5 text-[13px] text-[#6E6C66]">
              {existing?.source === "google"
                ? "Synced from Google Calendar — read only"
                : existing?.source === "notion"
                  ? "Synced from Notion — read only"
                  : isEdit ? "Update this event" : "Add a calendar event"}
            </div>
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 text-[#6E6C66] hover:text-[#1E1E1C]">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5 md:gap-5 md:px-8 md:py-7">
          <Field label="Title" error={errors.title}>
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Event title"
              disabled={isReadOnly}
              className="w-full rounded-lg border-[1.5px] bg-[#FAFAF8] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none placeholder:text-[#AEABA5] disabled:opacity-50"
              style={{ borderColor: errors.title ? S.red : S.border }}
            />
          </Field>

          {/* All-day toggle */}
          <Field label="All Day">
            <button
              onClick={() => !isReadOnly && set("allDay", !form.allDay)}
              disabled={isReadOnly}
              className="flex h-10 w-12 items-center rounded-full border border-[#E4E2DC] p-1 transition-colors disabled:opacity-50"
              style={{ background: form.allDay ? S.blue : S.border }}
            >
              <div
                className="h-6 w-6 rounded-full bg-white shadow transition-transform"
                style={{ transform: form.allDay ? "translateX(16px)" : "translateX(0)" }}
              />
            </button>
          </Field>

          {/* Date + times */}
          <div className={`grid gap-4 ${form.allDay ? "grid-cols-1" : "grid-cols-3"}`}>
            <Field label="Date" error={errors.date}>
              <input
                type="date"
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
                disabled={isReadOnly}
                className="w-full rounded-lg border-[1.5px] bg-[#FAFAF8] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none disabled:opacity-50"
                style={{ borderColor: errors.date ? S.red : S.border }}
              />
            </Field>
            {!form.allDay && (
              <>
                <Field label="Start">
                  <input
                    type="time"
                    value={form.startTime}
                    onChange={(e) => set("startTime", e.target.value)}
                    disabled={isReadOnly}
                    className="w-full rounded-lg border-[1.5px] border-[#E4E2DC] bg-[#FAFAF8] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none disabled:opacity-50"
                  />
                </Field>
                <Field label="End" error={errors.endTime}>
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => set("endTime", e.target.value)}
                    disabled={isReadOnly}
                    className="w-full rounded-lg border-[1.5px] bg-[#FAFAF8] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none disabled:opacity-50"
                    style={{ borderColor: errors.endTime ? S.red : S.border }}
                  />
                </Field>
              </>
            )}
          </div>

          {/* Color */}
          <Field label="Color">
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => !isReadOnly && set("color", c.value)}
                  disabled={isReadOnly}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors disabled:opacity-50"
                  style={{
                    background: c.value || "#E4E2DC",
                    borderColor: form.color === c.value ? "#fff" : "transparent",
                  }}
                  title={c.name}
                >
                  {form.color === c.value && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </Field>

          {/* Description */}
          <Field label="Description" hint="Optional">
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Event details…"
              disabled={isReadOnly}
              rows={3}
              className="w-full resize-y rounded-lg border-[1.5px] border-[#E4E2DC] bg-[#FAFAF8] px-3.5 py-2.5 text-sm leading-relaxed text-[#1E1E1C] outline-none placeholder:text-[#AEABA5] disabled:opacity-50"
            />
          </Field>

          {isReadOnly && (
            <div className="rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] p-3 text-[13px] text-[#6E6C66]">
              This event is synced from an external source and cannot be edited here. Make changes in the original calendar and re-sync.
            </div>
          )}
        </div>

        {/* Footer */}
        {!isReadOnly && (
          <div className="flex flex-col gap-2.5 border-t border-[#E4E2DC] px-5 py-4 md:px-8 md:py-5">
            <div className="flex gap-2.5">
              <button
                onClick={onClose}
                className="flex-1 rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] py-3 text-sm font-semibold text-[#3C3B38]"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="flex-[2] rounded-lg py-3 text-sm font-bold text-white"
                style={{ background: S.blue }}
              >
                {isEdit ? "Save Changes" : "Add Event"}
              </button>
            </div>
            {isEdit && onDelete && existing && (
              <button
                onClick={() => { onDelete(existing.id); onClose(); }}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg py-2.5 text-[13px] font-semibold"
                style={{ background: S.redBg, color: S.red }}
              >
                Delete Event
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function Field({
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
        <label className="text-xs font-semibold uppercase tracking-wide text-[#6E6C66]">{label}</label>
        {hint && <span className="text-[11px] text-[#6E6C66]">{hint}</span>}
      </div>
      {children}
      {error && <span className="text-[11px]" style={{ color: S.red }}>{error}</span>}
    </div>
  );
}
