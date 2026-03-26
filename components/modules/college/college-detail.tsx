"use client";

import { useState } from "react";
import type {
  College,
  CollegeDeadline,
  CollegeEssay,
  CollegeRequirement,
  ApplicationPortal,
  CollegePortal,
  CollegeDetailTab,
  DeadlineType,
  EssayStatus,
  EssayType,
} from "@/types/college";
import { K } from "./constants";
import { OverviewTab } from "./overview-tab";
import { MajorTab } from "./major-tab";
import { ChecklistTab } from "./checklist-tab";
import { DeadlinesTab } from "./deadlines-tab";
import { EssaysTab } from "./essays-tab";
import { OxfordTab } from "./oxford-tab";

interface Props {
  college: College;
  deadlines: CollegeDeadline[];
  essays: CollegeEssay[];
  requirements: CollegeRequirement[];
  portals: ApplicationPortal[];
  collegePortals: CollegePortal[];
  onToggleRequirement: (id: string, completed: boolean) => void;
  onDeleteRequirement: (id: string) => void;
  onSeedDefaults: (collegeId: string) => void;
  onAddDeadline: (d: { college_id: string; type: DeadlineType; deadline_date: string; notes: string | null }) => void;
  onDeleteDeadline: (id: string) => void;
  onAddEssay: (e: { college_id?: string; portal_id?: string; essay_type?: EssayType; prompt: string; word_limit: number | null }) => void;
  onUpdateEssay: (e: { id: string; status?: EssayStatus; content?: string; prompt?: string }) => void;
  onDeleteEssay: (id: string) => void;
  onUpdateCollege: (id: string, fields: Partial<College>) => void;
  onRemoveCollege: (id: string) => void;
  onLinkPortal: (collegeId: string, portalId: string) => void;
  onUnlinkPortal: (id: string) => void;
  onCreatePortal: (name: string, slug: string) => Promise<ApplicationPortal | null>;
}

export function CollegeDetail({
  college,
  deadlines,
  essays,
  requirements,
  portals,
  collegePortals,
  onToggleRequirement,
  onDeleteRequirement,
  onSeedDefaults,
  onAddDeadline,
  onDeleteDeadline,
  onAddEssay,
  onUpdateEssay,
  onDeleteEssay,
  onUpdateCollege,
  onRemoveCollege,
  onLinkPortal,
  onUnlinkPortal,
  onCreatePortal,
}: Props) {
  const isOxford = college.name === "University of Oxford";
  const tabs: { id: CollegeDetailTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "major", label: "Major" },
    { id: "checklist", label: "Checklist" },
    { id: "deadlines", label: "Deadlines" },
    { id: "essays", label: "Essays" },
    ...(isOxford ? [{ id: "oxford" as const, label: "Oxford" }] : []),
  ];

  const [tab, setTab] = useState<CollegeDetailTab>("overview");

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Tab bar */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E4E2DC] px-5 py-2 md:px-6">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="shrink-0 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors"
              style={{
                background: active ? K.indigoLight : "transparent",
                color: active ? K.indigoDark : K.muted,
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 py-5 md:px-6">
        {tab === "overview" && (
          <OverviewTab
            college={college}
            onUpdateCollege={onUpdateCollege}
            onRemoveCollege={onRemoveCollege}
          />
        )}
        {tab === "major" && <MajorTab college={college} />}
        {tab === "checklist" && (
          <ChecklistTab
            collegeId={college.id}
            requirements={requirements}
            onToggle={onToggleRequirement}
            onDelete={onDeleteRequirement}
            onSeedDefaults={onSeedDefaults}
          />
        )}
        {tab === "deadlines" && (
          <DeadlinesTab
            collegeId={college.id}
            deadlines={deadlines}
            onAdd={onAddDeadline}
            onDelete={onDeleteDeadline}
          />
        )}
        {tab === "essays" && (
          <EssaysTab
            college={college}
            essays={essays}
            portals={portals}
            collegePortals={collegePortals}
            onAddEssay={onAddEssay}
            onUpdateEssay={onUpdateEssay}
            onDeleteEssay={onDeleteEssay}
            onLinkPortal={onLinkPortal}
            onUnlinkPortal={onUnlinkPortal}
            onCreatePortal={onCreatePortal}
          />
        )}
        {tab === "oxford" && isOxford && <OxfordTab college={college} />}
      </div>
    </div>
  );
}
