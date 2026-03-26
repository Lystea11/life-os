"use client";

import { useState } from "react";
import type { TestType, TestTypeWithData } from "@/types/tests";
import { T, TEST_PRESETS } from "./constants";
import { TestTypeCard } from "./test-type-card";

interface Props {
  testTypesWithData: TestTypeWithData[];
  onAddTestType: (name: string, category: "standardized") => void;
  onDeleteTestType: (id: string) => void;
  onAddScore: (testTypeId: string) => void;
  onSetGoal: (testTypeId: string) => void;
}

export function StandardizedTab({
  testTypesWithData,
  onAddTestType,
  onDeleteTestType,
  onAddScore,
  onSetGoal,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");

  const handleCreate = () => {
    const name = newName.trim();
    if (!name) return;
    onAddTestType(name, "standardized");
    setNewName("");
    setShowForm(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-0">
        <div>
          <h2 className="text-[15px] font-bold text-[#1E1E1C] md:text-lg">Standardized Tests</h2>
          <p className="mt-0.5 text-[13px] text-[#6E6C66]">SAT, ACT, AP, TOEFL, and more</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-bold text-white"
            style={{ background: T.teal }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <path d="M12 5v14" /><path d="M5 12h14" />
            </svg>
            Add Test Type
          </button>
        )}
      </div>

      {/* Inline create form */}
      {showForm && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] p-4 md:flex-row md:items-end md:p-5">
          <div className="flex flex-1 flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-[#6E6C66]">
              Test Name
            </label>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. SAT, TOEFL iBT…"
              className="w-full rounded-lg border-[1.5px] border-[#E4E2DC] bg-[#ECEAE5] px-3.5 py-2.5 text-sm text-[#1E1E1C] outline-none placeholder:text-[#AEABA5]"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            />
            {/* Preset quick-picks */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {TEST_PRESETS.map((p) => (
                <button
                  key={p.name}
                  onClick={() => setNewName(p.name)}
                  className="rounded-md border border-[#E4E2DC] px-2 py-1 text-[11px] font-medium text-[#6E6C66] transition-colors hover:border-[#E4E2DC] hover:text-[#1E1E1C]"
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { setShowForm(false); setNewName(""); }}
              className="rounded-lg border border-[#E4E2DC] bg-[#ECEAE5] px-4 py-2.5 text-sm font-semibold text-[#3C3B38]"
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              className="rounded-lg px-4 py-2.5 text-sm font-bold text-white"
              style={{ background: T.teal, opacity: newName.trim() ? 1 : 0.5 }}
            >
              Create
            </button>
          </div>
        </div>
      )}

      {/* Cards grid */}
      {testTypesWithData.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {testTypesWithData.map((d) => (
            <TestTypeCard
              key={d.type.id}
              data={d}
              onAddScore={() => onAddScore(d.type.id)}
              onSetGoal={() => onSetGoal(d.type.id)}
              onDelete={() => onDeleteTestType(d.type.id)}
            />
          ))}
        </div>
      ) : (
        !showForm && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E4E2DC] py-16 text-center">
            <div className="mb-3 text-4xl opacity-40">📝</div>
            <div className="mb-1.5 text-sm font-semibold text-[#3C3B38]">No test types yet</div>
            <div className="text-[13px] text-[#6E6C66]">
              Add a standardized test to start tracking scores and goals.
            </div>
          </div>
        )
      )}
    </div>
  );
}
