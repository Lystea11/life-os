"use client";

import { useState } from "react";
import type { College, AdmissionTier, ScorecardSearchResult } from "@/types/college";
import { K, TIER_COLORS, COUNTRY_FLAGS, REGION_MAP, STATUS_COLORS } from "./constants";
import { CollegeSearch } from "./college-search";

type TierFilter = "All" | AdmissionTier;
type RegionFilter = "All" | "USA" | "Canada" | "Europe";
type SortKey = "tier" | "name" | "interest";

const TIER_ORDER: Record<string, number> = {
  "Safety": 0, "Target": 1, "Reach": 2, "Super reach": 3,
};

interface Props {
  colleges: College[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddFromScorecard: (result: ScorecardSearchResult) => void;
  onAddManual: (name: string, country: string, website: string) => void;
  onRemoveCollege: (id: string) => void;
}

export function CollegeSidebar({
  colleges,
  selectedId,
  onSelect,
  onAddFromScorecard,
  onAddManual,
  onRemoveCollege,
}: Props) {
  const [tierFilter, setTierFilter] = useState<TierFilter>("All");
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("All");
  const [sort, setSort] = useState<SortKey>("tier");
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualCountry, setManualCountry] = useState("");
  const [manualWebsite, setManualWebsite] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const existingScorecardIds = new Set(
    colleges.filter((c) => c.scorecard_id != null).map((c) => c.scorecard_id!)
  );

  const filtered = colleges.filter((c) => {
    const tier = c.metadata?.admissionTier;
    if (tierFilter !== "All" && tier !== tierFilter) return false;
    if (regionFilter !== "All") {
      const region = REGION_MAP[c.country ?? ""] ?? "";
      if (region !== regionFilter) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "tier") {
      const ta = TIER_ORDER[a.metadata?.admissionTier ?? ""] ?? 99;
      const tb = TIER_ORDER[b.metadata?.admissionTier ?? ""] ?? 99;
      return ta - tb || a.name.localeCompare(b.name);
    }
    if (sort === "name") return a.name.localeCompare(b.name);
    // interest
    const ia = a.metadata?.interestLevel === "Yes" ? 0 : a.metadata?.interestLevel === "Kinda" ? 1 : 2;
    const ib = b.metadata?.interestLevel === "Yes" ? 0 : b.metadata?.interestLevel === "Kinda" ? 1 : 2;
    return ia - ib || a.name.localeCompare(b.name);
  });

  const handleManualAdd = () => {
    if (!manualName.trim()) return;
    onAddManual(manualName.trim(), manualCountry.trim(), manualWebsite.trim());
    setManualName("");
    setManualCountry("");
    setManualWebsite("");
    setShowManualForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirmDeleteId === id) {
      onRemoveCollege(id);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  };

  return (
    <div className="flex h-full flex-col border-r border-[#E4E2DC] bg-[#FAFAF8]">
      {/* Header */}
      <div className="border-b border-[#E4E2DC] px-4 py-3.5">
        <h2 className="text-sm font-bold text-[#1E1E1C]">Colleges</h2>
        <div className="mt-0.5 text-[10px] text-[#6E6C66]">
          {filtered.length} of {colleges.length}
        </div>
      </div>

      {/* Search */}
      <div className="border-b border-[#E4E2DC] px-3 py-2.5">
        <CollegeSearch
          existingScorecardIds={existingScorecardIds}
          onAdd={onAddFromScorecard}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2 border-b border-[#E4E2DC] px-3 py-2.5">
        {/* Tier filter */}
        <div className="flex flex-wrap gap-1">
          {(["All", "Safety", "Target", "Reach", "Super reach"] as TierFilter[]).map((t) => (
            <button
              key={t}
              onClick={() => setTierFilter(t)}
              className="rounded-md px-2 py-1 text-[10px] font-semibold transition-colors"
              style={{
                background: tierFilter === t ? K.indigoLight : "transparent",
                color: tierFilter === t ? K.indigoDark : K.muted,
                border: `1px solid ${tierFilter === t ? "rgba(129,140,248,0.3)" : "transparent"}`,
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Region + Sort row */}
        <div className="flex items-center gap-2">
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as RegionFilter)}
            className="flex-1 rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-2 py-1 text-[10px] text-[#3C3B38] outline-none"
          >
            <option value="All">All regions</option>
            <option value="USA">USA</option>
            <option value="Canada">Canada</option>
            <option value="Europe">Europe</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="flex-1 rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-2 py-1 text-[10px] text-[#3C3B38] outline-none"
          >
            <option value="tier">Sort: Tier</option>
            <option value="name">Sort: Name</option>
            <option value="interest">Sort: Interest</option>
          </select>
        </div>
      </div>

      {/* College list */}
      <nav className="flex-1 overflow-y-auto p-2">
        {sorted.map((c) => {
          const active = selectedId === c.id;
          const tier = c.metadata?.admissionTier;
          const tierStyle = tier ? TIER_COLORS[tier] : null;
          const flag = COUNTRY_FLAGS[c.country ?? ""] ?? "";
          const statusCfg = STATUS_COLORS[c.status];

          return (
            <div
              key={c.id}
              className="group relative mb-0.5 flex w-full items-center rounded-lg transition-colors"
              style={{ background: active ? K.indigoLight : "transparent" }}
            >
              <button
                onClick={() => onSelect(c.id)}
                className="flex flex-1 items-center gap-2.5 px-3 py-2.5 text-left"
              >
                <div className="min-w-0 flex-1">
                  <div
                    className="truncate text-[13px] font-semibold"
                    style={{ color: active ? "#1E1E1C" : "#6E6C66" }}
                  >
                    {flag} {c.name}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    {tierStyle && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[9px] font-bold"
                        style={{
                          background: tierStyle.bg,
                          color: tierStyle.text,
                          border: `1px solid ${tierStyle.border}`,
                        }}
                      >
                        {tier}
                      </span>
                    )}
                    {c.status !== "researching" && statusCfg && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[9px] font-bold"
                        style={{ background: statusCfg.bg, color: statusCfg.color }}
                      >
                        {statusCfg.label}
                      </span>
                    )}
                  </div>
                </div>
              </button>
              {/* Delete button */}
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}
                className="mr-2 shrink-0 rounded-md p-1 text-[#AEABA5] opacity-0 transition-opacity hover:text-[#A06060] group-hover:opacity-100"
                title={confirmDeleteId === c.id ? "Click again to confirm" : "Remove college"}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  {confirmDeleteId === c.id ? (
                    <><path d="M12 9v4" /><path d="M12 17h.01" /><circle cx="12" cy="12" r="10" /></>
                  ) : (
                    <><path d="M18 6L6 18" /><path d="M6 6l12 12" /></>
                  )}
                </svg>
              </button>
            </div>
          );
        })}
        {sorted.length === 0 && (
          <div className="py-8 text-center text-[12px] text-[#6E6C66]">
            No colleges match filters
          </div>
        )}
      </nav>

      {/* Add manually */}
      <div className="border-t border-[#E4E2DC] p-3">
        {showManualForm ? (
          <div className="flex flex-col gap-2">
            <input
              type="text"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              placeholder="College name"
              className="rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
            />
            <input
              type="text"
              value={manualCountry}
              onChange={(e) => setManualCountry(e.target.value)}
              placeholder="Country (e.g. Canada, UK)"
              className="rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
            />
            <input
              type="text"
              value={manualWebsite}
              onChange={(e) => setManualWebsite(e.target.value)}
              placeholder="Website (optional)"
              className="rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-2.5 py-1.5 text-[11px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5]"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowManualForm(false)}
                className="flex-1 rounded-md border border-[#E4E2DC] bg-[#FFFFFF] py-1.5 text-[10px] font-semibold text-[#6E6C66]"
              >
                Cancel
              </button>
              <button
                onClick={handleManualAdd}
                className="flex-1 rounded-md py-1.5 text-[10px] font-bold text-white"
                style={{ background: K.indigo }}
              >
                Add
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowManualForm(true)}
            className="w-full rounded-md border border-dashed border-[#E4E2DC] py-2 text-[11px] font-medium text-[#6E6C66] transition-colors hover:border-[#E4E2DC] hover:text-[#3C3B38]"
          >
            + Add Manually (non-US)
          </button>
        )}
      </div>
    </div>
  );
}
