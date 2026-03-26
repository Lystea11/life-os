"use client";

import { useState } from "react";
import type { CollegeEssay, EssayStatus } from "@/types/college";
import { K, ESSAY_STATUS_CONFIG } from "./constants";
import { useIsMobile } from "@/components/modules/finance/hooks";

interface Props {
  collegeId: string;
  essays: CollegeEssay[];
  onAdd: (e: { college_id: string; essay_type: "supplemental"; prompt: string; word_limit: number | null }) => void;
  onUpdate: (e: { id: string; status?: EssayStatus; content?: string; prompt?: string }) => void;
  onDelete: (id: string) => void;
}

export function SupplementalEssaysSection({ collegeId, essays, onAdd, onUpdate, onDelete }: Props) {
  const mobile = useIsMobile();
  const myEssays = essays.filter(
    (e) => e.college_id === collegeId && (e.essay_type === "supplemental" || !e.essay_type)
  );

  const [showForm, setShowForm] = useState(false);
  const [formPrompt, setFormPrompt] = useState("");
  const [formWordLimit, setFormWordLimit] = useState("");

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEssay, setEditingEssay] = useState<CollegeEssay | null>(null);
  const [editContent, setEditContent] = useState("");

  const handleAdd = () => {
    if (!formPrompt.trim()) return;
    onAdd({
      college_id: collegeId,
      essay_type: "supplemental",
      prompt: formPrompt.trim(),
      word_limit: formWordLimit ? +formWordLimit : null,
    });
    setShowForm(false);
    setFormPrompt("");
    setFormWordLimit("");
  };

  const openEditor = (essay: CollegeEssay) => {
    setEditingEssay(essay);
    setEditContent(essay.content ?? "");
    setEditorOpen(true);
  };

  const saveEditor = () => {
    if (!editingEssay) return;
    onUpdate({ id: editingEssay.id, content: editContent });
    setEditorOpen(false);
    setEditingEssay(null);
  };

  const wordCount = editContent.trim() ? editContent.trim().split(/\s+/).length : 0;

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="text-[13px] font-bold text-[#1E1E1C]">Supplemental Essays</div>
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
            <textarea
              value={formPrompt}
              onChange={(e) => setFormPrompt(e.target.value)}
              placeholder="Essay prompt..."
              rows={3}
              className="w-full resize-y rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-3 py-2.5 text-[13px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
            />
            <input
              type="number" min="1"
              value={formWordLimit}
              onChange={(e) => setFormWordLimit(e.target.value)}
              placeholder="Word limit (optional)"
              className="rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] px-3 py-2 text-[12px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowForm(false)} className="flex-1 rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] py-2 text-[12px] font-semibold text-[#3C3B38]">
                Cancel
              </button>
              <button onClick={handleAdd} className="flex-1 rounded-lg py-2 text-[12px] font-bold text-white" style={{ background: K.indigo }}>
                Add Essay
              </button>
            </div>
          </div>
        )}

        {/* Essay list */}
        {myEssays.length > 0 ? (
          <div className="flex flex-col gap-2">
            {myEssays.map((e) => {
              const statusCfg = ESSAY_STATUS_CONFIG[e.status];
              return (
                <div key={e.id} className="rounded-lg border border-[#E4E2DC] bg-[#FAFAF8] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-medium text-[#3C3B38] line-clamp-2">{e.prompt ?? "Untitled essay"}</div>
                      {e.word_limit && <div className="mt-0.5 text-[11px] text-[#6E6C66]">{e.word_limit} words max</div>}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={e.status}
                        onChange={(ev) => onUpdate({ id: e.id, status: ev.target.value as EssayStatus })}
                        className="rounded-md border-none bg-transparent px-1 py-0.5 text-[11px] font-bold outline-none"
                        style={{ color: statusCfg.color }}
                      >
                        <option value="not_started">Not Started</option>
                        <option value="drafting">Drafting</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="done">Done</option>
                      </select>
                      <button onClick={() => onDelete(e.id)} className="rounded-md p-1 text-[#AEABA5] hover:text-[#A06060]">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <path d="M18 6L6 18" /><path d="M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => openEditor(e)}
                    className="mt-3 w-full rounded-lg border border-[#E4E2DC] py-2 text-[12px] font-semibold text-[#6E6C66] transition-colors hover:border-[#E4E2DC] hover:text-[#3C3B38]"
                  >
                    {e.content ? "Edit Essay" : "Start Writing"}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          !showForm && (
            <div className="py-6 text-center text-[12px] text-[#6E6C66]">
              No supplemental essays yet.
            </div>
          )
        )}
      </div>

      {/* Essay editor overlay */}
      {editorOpen && editingEssay && (
        <>
          <div onClick={() => setEditorOpen(false)} className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm" />
          <div
            className="fixed z-[201] flex flex-col bg-[#FFFFFF]"
            style={
              mobile
                ? { bottom: 0, left: 0, right: 0, height: "92dvh", borderRadius: "20px 20px 0 0" }
                : { top: 0, right: 0, height: "100%", width: 560 }
            }
          >
            {mobile && (
              <div className="flex justify-center pt-2.5">
                <div className="h-1 w-9 rounded-full bg-[#E4E2DC]" />
              </div>
            )}
            <div className="flex items-start justify-between border-b border-[#E4E2DC] px-5 pb-3.5 pt-4 md:px-8 md:pb-5 md:pt-7">
              <div className="min-w-0 flex-1">
                <div className="text-lg font-bold text-[#1E1E1C]">Essay Editor</div>
                <div className="mt-0.5 text-[12px] text-[#6E6C66] line-clamp-2">{editingEssay.prompt ?? "Untitled"}</div>
              </div>
              <button onClick={() => setEditorOpen(false)} className="rounded-md p-1.5 text-[#6E6C66] hover:text-[#3C3B38]">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M18 6L6 18" /><path d="M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex items-center justify-between border-b border-[#E4E2DC] px-5 py-2 md:px-8">
              <span className="text-[11px] text-[#6E6C66]">
                {wordCount} words{editingEssay.word_limit ? ` / ${editingEssay.word_limit}` : ""}
              </span>
              {editingEssay.word_limit && wordCount > editingEssay.word_limit && (
                <span className="text-[11px] font-bold" style={{ color: K.red }}>Over limit</span>
              )}
            </div>
            <div className="flex-1 overflow-hidden px-5 py-4 md:px-8">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="h-full w-full resize-none bg-transparent text-[14px] leading-relaxed text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
                placeholder="Start writing your essay..."
              />
            </div>
            <div className="flex gap-2.5 border-t border-[#E4E2DC] px-5 py-4 md:px-8">
              <button onClick={() => setEditorOpen(false)} className="flex-1 rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] py-3 text-sm font-semibold text-[#3C3B38]">
                Cancel
              </button>
              <button onClick={saveEditor} className="flex-[2] rounded-lg py-3 text-sm font-bold text-white" style={{ background: K.indigo }}>
                Save
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
