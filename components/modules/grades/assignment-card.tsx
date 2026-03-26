"use client";

import { useState } from "react";
import type { EdsByAssignment } from "@/types/grades";
import { LETTER_TIERS, LETTER_DISPLAY, normalizeLetterCode } from "@/types/grades";

function formatDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const TYPE_STYLES: Record<string, { label: string; color: string; bg: string }> = {
  major: { label: "Major", color: "#5A7FA8", bg: "rgba(90,127,168,0.12)" },
  minor: { label: "Minor", color: "#6E6C66", bg: "rgba(110,108,102,0.08)" },
  formative: { label: "Formative", color: "#6E6C66", bg: "rgba(110,108,102,0.08)" },
};

export function AssignmentCard({ assignment }: { assignment: EdsByAssignment }) {
  const [expanded, setExpanded] = useState(false);
  const a = assignment;
  const typeStyle = TYPE_STYLES[a.assignmentType] ?? TYPE_STYLES.major;
  const isFeedbackOnly = a.assignmentType !== "major";
  const isUngraded = a.gradeKind === "empty";

  // Build metadata pieces
  const metaParts: string[] = [];
  if (a.dueDate) metaParts.push(`Due ${formatDate(a.dueDate)}`);
  if (a.gradedDate) metaParts.push(`Graded ${formatDate(a.gradedDate)}`);
  if (a.unitName) metaParts.push(`Unit: ${a.unitName}`);

  // One-liner for description or comment
  const oneLiner = a.description || a.teacherComment || "";

  return (
    <div
      className="cursor-pointer rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] transition-colors hover:border-[#d5d3cd]"
      style={isFeedbackOnly ? { opacity: 0.7 } : undefined}
      onClick={() => setExpanded((e) => !e)}
    >
      {/* Collapsed row */}
      <div className="flex items-center gap-3 px-4 py-3 md:px-5">
        {/* Left: badges + title + one-liner + meta */}
        <div className="min-w-0 flex-1">
          {/* Type badge + flags */}
          <div className="mb-1 flex flex-wrap items-center gap-1">
            <span
              className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
              style={{ color: typeStyle.color, background: typeStyle.bg }}
            >
              {typeStyle.label}
            </span>
            {a.isLate && (
              <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide bg-[#F0E4E4] text-[#804848]">
                Late
              </span>
            )}
            {a.isMissing && (
              <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide bg-[#EEE6DA] text-[#6B5540]">
                Missing
              </span>
            )}
          </div>

          {/* Title */}
          <div className="truncate text-[13px] font-semibold text-[#3C3B38]">
            {a.title}
          </div>

          {/* One-liner description/comment */}
          {oneLiner && (
            <div className="mt-0.5 truncate text-[11px] text-[#6E6C66]">
              {oneLiner}
            </div>
          )}

          {/* Metadata row */}
          {metaParts.length > 0 && (
            <div className="mt-1 text-[10px] text-[#AEABA5]">
              {metaParts.join(" · ")}
            </div>
          )}
        </div>

        {/* Right: strand pills or "Not graded" */}
        <div className="flex shrink-0 items-center gap-1.5">
          {isUngraded ? (
            <span className="rounded-full border border-[#E4E2DC] px-2 py-0.5 text-[10px] font-medium text-[#6E6C66]">
              Not graded
            </span>
          ) : a.gradeKind === "yesno" ? (
            a.strands.map((s) => {
              const lc = s.letterCode.toLowerCase();
              const isYes = lc === "yes" || lc === "y";
              const isNo = lc === "no" || lc === "n";
              return (
                <span
                  key={s.key}
                  className="rounded-md px-2 py-1 text-[11px] font-bold"
                  style={{
                    background: isYes
                      ? "rgba(74,124,111,0.12)"
                      : isNo
                        ? "rgba(160,96,96,0.12)"
                        : "rgba(174,171,165,0.12)",
                    color: isYes ? "#4A7C6F" : isNo ? "#A06060" : "#AEABA5",
                  }}
                >
                  {isYes ? "Y" : isNo ? "N" : s.letterCode.toUpperCase()}
                </span>
              );
            })
          ) : (
            a.strands.map((s) => {
              const code = normalizeLetterCode(s.letterCode);
              const tier = LETTER_TIERS[code];
              const color = tier?.color ?? "#AEABA5";
              const bg = tier?.bg ?? "rgba(174,171,165,0.12)";
              return (
                <span
                  key={s.key}
                  className="rounded-md px-2 py-1 text-[11px] font-bold uppercase"
                  style={{ background: bg, color }}
                >
                  {LETTER_DISPLAY[code] ?? code.toUpperCase()}
                </span>
              );
            })
          )}

          {/* Expand chevron */}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ml-1 shrink-0 text-[#AEABA5] transition-transform duration-200"
            style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>

      {/* Expanded detail */}
      <div
        className="overflow-hidden transition-all duration-200"
        style={{
          maxHeight: expanded ? "500px" : "0px",
          opacity: expanded ? 1 : 0,
        }}
      >
        <div className="border-t border-[#E4E2DC] px-5 py-3.5">
          {/* Full strand details */}
          {a.strands.length > 0 && a.gradeKind !== "yesno" && (
            <div className="mb-3 flex flex-wrap gap-2">
              {a.strands.map((s) => {
                const code = normalizeLetterCode(s.letterCode);
                const tier = LETTER_TIERS[code];
                return (
                  <div
                    key={s.key}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5"
                    style={{ background: tier?.bg ?? "rgba(174,171,165,0.12)" }}
                  >
                    <span className="text-[11px] font-medium text-[#3C3B38]">{s.label}</span>
                    <span
                      className="text-[11px] font-bold uppercase"
                      style={{ color: tier?.color ?? "#AEABA5" }}
                    >
                      {LETTER_DISPLAY[code] ?? code.toUpperCase()}
                    </span>
                    <span className="text-[10px] text-[#6E6C66]">
                      {s.score}/{s.maxScore}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {a.description && (
            <div className="mb-2 text-[12px] leading-relaxed text-[#6E6C66]">
              {a.description}
            </div>
          )}

          {a.teacherComment && (
            <blockquote className="mb-3 border-l-2 border-[#AEABA5] pl-3 text-[13px] italic leading-relaxed text-[#6E6C66]">
              {a.teacherComment}
            </blockquote>
          )}

          {a.standardCodes && a.standardCodes.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1">
              {a.standardCodes.map((code) => (
                <span key={code} className="rounded bg-[#ECEAE5] px-1.5 py-0.5 text-[10px] text-[#6E6C66]">
                  {code}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6E6C66]">
            {isFeedbackOnly && (
              <span className="rounded-full border border-[#E4E2DC] px-2 py-0.5 font-medium text-[#6E6C66]">
                Does not count toward average
              </span>
            )}
          </div>

          {!a.teacherComment && !a.description && !isFeedbackOnly && a.strands.length === 0 && (
            <div className="text-[12px] text-[#AEABA5]">No additional details.</div>
          )}
        </div>
      </div>
    </div>
  );
}
