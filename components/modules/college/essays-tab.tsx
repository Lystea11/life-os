"use client";

import type { College, CollegeEssay, ApplicationPortal, CollegePortal, EssayStatus, EssayType } from "@/types/college";
import { PortalEssaysSection } from "./portal-essays-section";
import { SupplementalEssaysSection } from "./supplemental-essays-section";

interface Props {
  college: College;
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

export function EssaysTab({
  college,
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
  return (
    <div className="flex flex-col gap-8">
      <PortalEssaysSection
        collegeId={college.id}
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

      <div className="border-t border-[#E4E2DC]" />

      <SupplementalEssaysSection
        collegeId={college.id}
        essays={essays}
        onAdd={onAddEssay}
        onUpdate={onUpdateEssay}
        onDelete={onDeleteEssay}
      />
    </div>
  );
}
