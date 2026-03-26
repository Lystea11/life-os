"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { College, CollegeStatus } from "@/types/college";
import { STATUS_COLORS, TIER_COLORS, K } from "./constants";
import type { AdmissionTier } from "@/types/college";

const STATUS_ORDER: CollegeStatus[] = [
  "researching",
  "applying",
  "applied",
  "accepted",
  "waitlisted",
  "rejected",
  "enrolled",
];

interface Props {
  colleges: College[];
  onSelectCollege: (id: string) => void;
  onUpdateStatus: (id: string, status: CollegeStatus) => void;
}

/* ── Draggable college card ── */
function CollegeCard({
  college,
  onSelect,
  isDragOverlay,
}: {
  college: College;
  onSelect: (id: string) => void;
  isDragOverlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: college.id, data: { college } });

  const tier = (college.metadata?.admissionTier ?? null) as AdmissionTier | null;
  const tierCfg = tier ? TIER_COLORS[tier] : null;

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
  };

  const inner = (
    <div
      ref={!isDragOverlay ? setNodeRef : undefined}
      style={!isDragOverlay ? style : undefined}
      className={`group rounded-lg border bg-[#FFFFFF] p-2.5 transition-shadow ${
        isDragOverlay
          ? "border-[#E4E2DC] shadow-2xl shadow-black/10 ring-1 ring-[#5A7FA8]/30"
          : "border-[#E4E2DC] hover:border-[#E4E2DC] hover:shadow-lg hover:shadow-black/5"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          onClick={() => onSelect(college.id)}
          className="min-w-0 flex-1 text-left"
        >
          <div className="truncate text-[12px] font-semibold text-[#3C3B38] group-hover:text-[#1E1E1C]">
            {college.name}
          </div>
          {(college.city || college.state) && (
            <div className="mt-0.5 truncate text-[10px] text-[#6E6C66]">
              {[college.city, college.state].filter(Boolean).join(", ")}
            </div>
          )}
        </button>
        <div
          {...listeners}
          {...attributes}
          className="mt-0.5 shrink-0 cursor-grab rounded p-0.5 text-[#AEABA5] opacity-0 transition-opacity group-hover:opacity-100 active:cursor-grabbing"
          title="Drag to change status"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="5" cy="3" r="1.5" />
            <circle cx="11" cy="3" r="1.5" />
            <circle cx="5" cy="8" r="1.5" />
            <circle cx="11" cy="8" r="1.5" />
            <circle cx="5" cy="13" r="1.5" />
            <circle cx="11" cy="13" r="1.5" />
          </svg>
        </div>
      </div>
      {tierCfg && (
        <div className="mt-1.5">
          <span
            className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide"
            style={{ background: tierCfg.bg, color: tierCfg.text }}
          >
            {tier}
          </span>
        </div>
      )}
    </div>
  );

  return inner;
}

/* ── Drag overlay (ghost card) ── */
function DragOverlayCard({ college, onSelect }: { college: College; onSelect: (id: string) => void }) {
  return <CollegeCard college={college} onSelect={onSelect} isDragOverlay />;
}

/* ── Droppable column ── */
function StatusColumn({
  status,
  colleges,
  onSelect,
  isOver,
}: {
  status: CollegeStatus;
  colleges: College[];
  onSelect: (id: string) => void;
  isOver: boolean;
}) {
  const { setNodeRef } = useDroppable({ id: status });
  const cfg = STATUS_COLORS[status];
  const MAX = 8;
  const extra = colleges.length - MAX;

  return (
    <div
      ref={setNodeRef}
      className={`flex min-w-[160px] flex-1 flex-col rounded-xl border transition-all ${
        isOver
          ? "border-[#5A7FA8]/50 bg-[#E0E9F3]/30 shadow-lg shadow-[#5A7FA8]/10"
          : "border-[#E4E2DC] bg-[#FAFAF8]"
      }`}
    >
      {/* Column header with colored top accent */}
      <div
        className="rounded-t-xl px-3.5 pb-2.5 pt-3"
        style={{
          borderTop: `2px solid ${cfg.color}`,
        }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E6C66]">
            {cfg.label}
          </span>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums"
            style={{ background: cfg.bg, color: cfg.color }}
          >
            {colleges.length}
          </span>
        </div>
      </div>

      {/* Cards */}
      <div className="flex flex-1 flex-col gap-1.5 px-2 pb-2.5">
        {colleges.slice(0, MAX).map((c) => (
          <CollegeCard key={c.id} college={c} onSelect={onSelect} />
        ))}
        {extra > 0 && (
          <div className="px-2 py-1.5 text-center text-[10px] font-medium text-[#6E6C66]">
            +{extra} more
          </div>
        )}
        {colleges.length === 0 && (
          <div
            className={`flex flex-1 items-center justify-center rounded-lg border border-dashed py-6 text-[11px] text-[#AEABA5] transition-colors ${
              isOver ? "border-[#5A7FA8]/40 text-[#5A7FA8]" : "border-[#E4E2DC]"
            }`}
          >
            {isOver ? "Drop here" : "None"}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Main widget ── */
export function PipelineWidget({
  colleges,
  onSelectCollege,
  onUpdateStatus,
}: Props) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const grouped: Record<CollegeStatus, College[]> = {} as any;
  for (const s of STATUS_ORDER) grouped[s] = [];
  for (const c of colleges) {
    if (grouped[c.status]) grouped[c.status].push(c);
  }

  const activeCollege = activeId
    ? colleges.find((c) => c.id === activeId) ?? null
    : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragOver(event: DragOverEvent) {
    const over = event.over;
    if (over && STATUS_ORDER.includes(over.id as CollegeStatus)) {
      setOverId(over.id as string);
    } else {
      setOverId(null);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    setOverId(null);

    if (!over) return;
    const targetStatus = over.id as CollegeStatus;
    if (!STATUS_ORDER.includes(targetStatus)) return;

    const college = colleges.find((c) => c.id === active.id);
    if (college && college.status !== targetStatus) {
      onUpdateStatus(college.id, targetStatus);
    }
  }

  function handleDragCancel() {
    setActiveId(null);
    setOverId(null);
  }

  return (
    <div className="rounded-xl border border-[#E4E2DC] bg-[#FFFFFF] p-4 md:p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="text-[13px] font-bold tracking-tight text-[#1E1E1C]">
            Application Pipeline
          </div>
          <div className="mt-0.5 text-[11px] text-[#6E6C66]">
            Drag colleges between stages to update status
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-[#6E6C66]">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" className="text-[#AEABA5]">
            <circle cx="5" cy="3" r="1.5" />
            <circle cx="11" cy="3" r="1.5" />
            <circle cx="5" cy="8" r="1.5" />
            <circle cx="11" cy="8" r="1.5" />
            <circle cx="5" cy="13" r="1.5" />
            <circle cx="11" cy="13" r="1.5" />
          </svg>
          Drag to move
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="flex gap-2.5 overflow-x-auto pb-2 md:gap-3">
          {STATUS_ORDER.map((status) => (
            <StatusColumn
              key={status}
              status={status}
              colleges={grouped[status]}
              onSelect={onSelectCollege}
              isOver={overId === status}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeCollege ? (
            <div className="w-[160px]">
              <DragOverlayCard
                college={activeCollege}
                onSelect={onSelectCollege}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
