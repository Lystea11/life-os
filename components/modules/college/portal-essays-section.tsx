"use client";

import { useState } from "react";
import type { CollegeEssay, ApplicationPortal, CollegePortal, EssayStatus, EssayType } from "@/types/college";
import { K, ESSAY_STATUS_CONFIG } from "./constants";
import { useIsMobile } from "@/components/modules/finance/hooks";

interface Props {
  collegeId: string;
  essays: CollegeEssay[];
  portals: ApplicationPortal[];
  collegePortals: CollegePortal[];
  onAddEssay: (e: { college_id?: string; portal_id?: string; essay_type?: EssayType; prompt: string; word_limit: number | null }) => void;
  onUpdateEssay: (e: { id: string; status?: EssayStatus; content?: string; prompt?: string }) => void;
  onDeleteEssay: (id: string) => void;
  onLinkPortal: (collegeId: string, portalId: string) => void;
  onUnlinkPortal: (id: string) => void;
  onCreatePortal: (name: string, slug: string) => Promise<ApplicationPortal | null>;
}

export function PortalEssaysSection({
  collegeId,
  essays,
  portals,
  collegePortals,
  onAddEssay,
  onUpdateEssay,
  onDeleteEssay,
  onLinkPortal,
  onUnlinkPortal,
  onCreatePortal,
}: Props) {
  const mobile = useIsMobile();
  const [showLinkDropdown, setShowLinkDropdown] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPortalName, setNewPortalName] = useState("");
  const [addingEssayPortalId, setAddingEssayPortalId] = useState<string | null>(null);
  const [formPrompt, setFormPrompt] = useState("");
  const [formWordLimit, setFormWordLimit] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEssay, setEditingEssay] = useState<CollegeEssay | null>(null);
  const [editContent, setEditContent] = useState("");

  // This college's linked portals
  const linkedCPs = collegePortals.filter((cp) => cp.college_id === collegeId);
  const linkedPortalIds = new Set(linkedCPs.map((cp) => cp.portal_id));
  const linkedPortals = portals.filter((p) => linkedPortalIds.has(p.id));
  const unlinkedPortals = portals.filter((p) => !linkedPortalIds.has(p.id));

  // Portal essays for this college
  const portalEssays = essays.filter((e) => e.essay_type === "portal" && e.portal_id != null);

  const handleLinkPortal = (portalId: string) => {
    onLinkPortal(collegeId, portalId);
    setShowLinkDropdown(false);
  };

  const handleUnlinkPortal = (portalId: string) => {
    const cp = linkedCPs.find((c) => c.portal_id === portalId);
    if (cp) onUnlinkPortal(cp.id);
  };

  const handleCreatePortal = async () => {
    if (!newPortalName.trim()) return;
    const slug = newPortalName.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const portal = await onCreatePortal(newPortalName.trim(), slug);
    if (portal) {
      onLinkPortal(collegeId, portal.id);
    }
    setNewPortalName("");
    setShowCreateForm(false);
  };

  const handleAddEssay = (portalId: string) => {
    if (!formPrompt.trim()) return;
    onAddEssay({
      portal_id: portalId,
      essay_type: "portal",
      prompt: formPrompt.trim(),
      word_limit: formWordLimit ? +formWordLimit : null,
    });
    setFormPrompt("");
    setFormWordLimit("");
    setAddingEssayPortalId(null);
  };

  const openEditor = (essay: CollegeEssay) => {
    setEditingEssay(essay);
    setEditContent(essay.content ?? "");
    setEditorOpen(true);
  };

  const saveEditor = () => {
    if (!editingEssay) return;
    onUpdateEssay({ id: editingEssay.id, content: editContent });
    setEditorOpen(false);
    setEditingEssay(null);
  };

  const wordCount = editContent.trim() ? editContent.trim().split(/\s+/).length : 0;

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="text-[13px] font-bold text-[#1E1E1C]">Application Portals</div>
          <div className="relative flex gap-2">
            {unlinkedPortals.length > 0 && (
              <button
                onClick={() => setShowLinkDropdown(!showLinkDropdown)}
                className="rounded-md px-2.5 py-1 text-[10px] font-bold text-white"
                style={{ background: K.indigo }}
              >
                Link Portal
              </button>
            )}
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="rounded-md border border-[#E4E2DC] px-2.5 py-1 text-[10px] font-semibold text-[#6E6C66] hover:text-[#3C3B38]"
            >
              + New
            </button>
            {showLinkDropdown && (
              <div className="absolute right-0 top-full z-50 mt-1 min-w-[160px] rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] py-1 shadow-xl">
                {unlinkedPortals.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleLinkPortal(p.id)}
                    className="w-full px-3 py-1.5 text-left text-[11px] text-[#3C3B38] hover:bg-[#ECEAE5]"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Create portal form */}
        {showCreateForm && (
          <div className="flex gap-2">
            <input
              type="text"
              value={newPortalName}
              onChange={(e) => setNewPortalName(e.target.value)}
              placeholder="Portal name"
              className="flex-1 rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
            />
            <button onClick={handleCreatePortal} className="rounded-md px-3 py-1.5 text-[10px] font-bold text-white" style={{ background: K.indigo }}>
              Create
            </button>
            <button onClick={() => setShowCreateForm(false)} className="rounded-md border border-[#E4E2DC] px-3 py-1.5 text-[10px] text-[#6E6C66]">
              Cancel
            </button>
          </div>
        )}

        {/* Linked portals with their essays */}
        {linkedPortals.length > 0 ? (
          linkedPortals.map((portal) => {
            const pEssays = portalEssays.filter((e) => e.portal_id === portal.id);
            return (
              <div key={portal.id} className="rounded-lg border border-[#E4E2DC] bg-[#FAFAF8]">
                <div className="flex items-center justify-between border-b border-[#ECEAE5] px-4 py-2.5">
                  <div className="text-[12px] font-semibold text-[#3C3B38]">{portal.name}</div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setAddingEssayPortalId(addingEssayPortalId === portal.id ? null : portal.id)}
                      className="text-[10px] font-bold"
                      style={{ color: K.indigo }}
                    >
                      + Essay
                    </button>
                    <button
                      onClick={() => handleUnlinkPortal(portal.id)}
                      className="rounded-md p-0.5 text-[#AEABA5] hover:text-[#A06060]"
                      title="Unlink portal"
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M18 6L6 18" /><path d="M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Add essay form */}
                {addingEssayPortalId === portal.id && (
                  <div className="border-b border-[#ECEAE5] p-3">
                    <textarea
                      value={formPrompt}
                      onChange={(e) => setFormPrompt(e.target.value)}
                      placeholder="Essay prompt..."
                      rows={2}
                      className="mb-2 w-full resize-y rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-3 py-2 text-[12px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number" min="1"
                        value={formWordLimit}
                        onChange={(e) => setFormWordLimit(e.target.value)}
                        placeholder="Word limit"
                        className="w-24 rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-2 py-1.5 text-[11px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
                      />
                      <button onClick={() => handleAddEssay(portal.id)} className="rounded-md px-3 py-1.5 text-[10px] font-bold text-white" style={{ background: K.indigo }}>
                        Add
                      </button>
                      <button onClick={() => setAddingEssayPortalId(null)} className="rounded-md border border-[#E4E2DC] px-3 py-1.5 text-[10px] text-[#6E6C66]">
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Essay list */}
                {pEssays.length > 0 ? (
                  <div className="divide-y divide-[#ECEAE5]">
                    {pEssays.map((e) => {
                      const statusCfg = ESSAY_STATUS_CONFIG[e.status];
                      return (
                        <div key={e.id} className="px-4 py-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="text-[12px] font-medium text-[#3C3B38] line-clamp-2">{e.prompt ?? "Untitled"}</div>
                              {e.word_limit && <div className="mt-0.5 text-[10px] text-[#6E6C66]">{e.word_limit} words max</div>}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <select
                                value={e.status}
                                onChange={(ev) => onUpdateEssay({ id: e.id, status: ev.target.value as EssayStatus })}
                                className="rounded-md border-none bg-transparent px-1 py-0.5 text-[10px] font-bold outline-none"
                                style={{ color: statusCfg.color }}
                              >
                                <option value="not_started">Not Started</option>
                                <option value="drafting">Drafting</option>
                                <option value="reviewing">Reviewing</option>
                                <option value="done">Done</option>
                              </select>
                              <button onClick={() => onDeleteEssay(e.id)} className="rounded-md p-0.5 text-[#AEABA5] hover:text-[#A06060]">
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                  <path d="M18 6L6 18" /><path d="M6 6l12 12" />
                                </svg>
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => openEditor(e)}
                            className="mt-2 w-full rounded-md border border-[#E4E2DC] py-1.5 text-[11px] font-semibold text-[#6E6C66] hover:border-[#E4E2DC] hover:text-[#3C3B38]"
                          >
                            {e.content ? "Edit Essay" : "Start Writing"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="px-4 py-4 text-center text-[11px] text-[#AEABA5]">
                    No essays yet
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="py-6 text-center text-[12px] text-[#6E6C66]">
            No portals linked. Link one above.
          </div>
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
