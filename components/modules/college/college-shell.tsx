"use client";

import { useState, useEffect, useCallback } from "react";
import type {
  College,
  CollegeDeadline,
  CollegeEssay,
  CollegeRequirement,
  ApplicationPortal,
  CollegePortal,
  CollegeStatus,
  DeadlineType,
  EssayStatus,
  EssayType,
  ScorecardSearchResult,
  AdmissionTier,
} from "@/types/college";
import { DEFAULT_REQUIREMENTS, DEFAULT_PORTALS, K } from "./constants";
import { CollegeSidebar } from "./college-sidebar";
import { CollegeDetail } from "./college-detail";
import { CollegeDashboardView } from "./college-dashboard-view";

type ViewMode = "dashboard" | "colleges";

function classifyTier(acceptanceRate: number | null): AdmissionTier {
  if (acceptanceRate == null) return "Target";
  if (acceptanceRate < 0.08) return "Super reach";
  if (acceptanceRate < 0.20) return "Reach";
  if (acceptanceRate < 0.50) return "Target";
  return "Safety";
}

export function CollegeShell() {
  const [view, setView] = useState<ViewMode>("dashboard");
  const [colleges, setColleges] = useState<College[]>([]);
  const [deadlines, setDeadlines] = useState<CollegeDeadline[]>([]);
  const [essays, setEssays] = useState<CollegeEssay[]>([]);
  const [requirements, setRequirements] = useState<CollegeRequirement[]>([]);
  const [portals, setPortals] = useState<ApplicationPortal[]>([]);
  const [collegePortals, setCollegePortals] = useState<CollegePortal[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // ── Fetch all data on mount ──
  useEffect(() => {
    (async () => {
      try {
        const [cRes, dRes, eRes, rRes, pRes, cpRes] = await Promise.all([
          fetch("/api/college/colleges"),
          fetch("/api/college/deadlines"),
          fetch("/api/college/essays"),
          fetch("/api/college/requirements"),
          fetch("/api/college/portals"),
          fetch("/api/college/college-portals"),
        ]);
        if (!cRes.ok) throw new Error("Failed to load colleges");

        const [cData, dData, eData, rData, pData, cpData] = await Promise.all([
          cRes.json(),
          dRes.ok ? dRes.json() : [],
          eRes.ok ? eRes.json() : [],
          rRes.ok ? rRes.json() : [],
          pRes.ok ? pRes.json() : [],
          cpRes.ok ? cpRes.json() : [],
        ]);

        setColleges(cData);
        setDeadlines(dData);
        setEssays(eData);
        setRequirements(rData);
        setCollegePortals(cpData);

        // Seed default portals if none exist
        if (Array.isArray(pData) && pData.length === 0) {
          const seedRes = await fetch("/api/college/portals", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(DEFAULT_PORTALS),
          });
          if (seedRes.ok) {
            const seeded = await seedRes.json();
            setPortals(seeded);
          } else {
            setPortals([]);
          }
        } else {
          setPortals(pData);
        }

        if (cData.length > 0) setSelectedId(cData[0].id);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── College CRUD ──
  const addCollegeFromScorecard = useCallback(async (result: ScorecardSearchResult) => {
    // Fetch full scorecard data
    const scRes = await fetch(`/api/college/scorecard?id=${result.id}`);
    if (!scRes.ok) return;
    const sc = await scRes.json();

    const tier = classifyTier(sc.scorecard_data.admissions.acceptance_rate);
    const acceptRate = sc.scorecard_data.admissions.acceptance_rate;

    const body = {
      name: sc.school.name,
      country: "USA",
      website: sc.school.website ? `https://${sc.school.website}` : null,
      scorecard_id: sc.school.id,
      city: sc.school.city,
      state: sc.school.state,
      ownership: sc.school.ownership,
      locale: sc.school.locale,
      scorecard_data: sc.scorecard_data,
      metadata: {
        admissionTier: tier,
        acceptanceRate: acceptRate != null ? `${(acceptRate * 100).toFixed(1)}%` : "N/A",
        applicationPortal: "",
        earlyOption: "",
        annualTuition: sc.scorecard_data.cost.tuition_out_state
          ? `$${sc.scorecard_data.cost.tuition_out_state.toLocaleString()}`
          : "N/A",
        applicationFee: null,
        superscores: false,
        hasInterview: false,
        hasSupplements: false,
        interestLevel: null,
        wouldBeHappy: null,
        visited: false,
        admissionsUrl: sc.school.website ? `https://${sc.school.website}` : "",
        benefits: "",
        downfalls: "",
        majorDevelopmentScore: null,
        targetMajor: null,
        majorReasoning: null,
      },
    };

    const res = await fetch("/api/college/colleges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const saved: College = await res.json();
      setColleges((prev) => [...prev, saved].sort((a, b) => a.name.localeCompare(b.name)));
      setSelectedId(saved.id);
    }
  }, []);

  const addCollegeManual = useCallback(async (name: string, country: string, website: string) => {
    const res = await fetch("/api/college/colleges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, country: country || null, website: website || null }),
    });
    if (res.ok) {
      const saved: College = await res.json();
      setColleges((prev) => [...prev, saved].sort((a, b) => a.name.localeCompare(b.name)));
      setSelectedId(saved.id);
    }
  }, []);

  const removeCollege = useCallback(async (id: string) => {
    const res = await fetch("/api/college/colleges", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setColleges((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (selectedId === id) {
          setSelectedId(next.length > 0 ? next[0].id : null);
        }
        return next;
      });
      setDeadlines((prev) => prev.filter((d) => d.college_id !== id));
      setEssays((prev) => prev.filter((e) => e.college_id !== id));
      setRequirements((prev) => prev.filter((r) => r.college_id !== id));
      setCollegePortals((prev) => prev.filter((cp) => cp.college_id !== id));
    }
  }, [selectedId]);

  const updateCollege = useCallback(async (id: string, fields: Partial<College>) => {
    const res = await fetch("/api/college/colleges", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...fields }),
    });
    if (res.ok) {
      const updated: College = await res.json();
      setColleges((prev) => prev.map((c) => (c.id === id ? updated : c)));
    }
  }, []);

  // ── Status update (optimistic, for pipeline DnD) ──
  const updateStatus = useCallback(async (id: string, status: CollegeStatus) => {
    setColleges((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
    await fetch("/api/college/colleges", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  }, []);

  // ── Requirement toggle (optimistic) ──
  const toggleRequirement = useCallback(async (id: string, completed: boolean) => {
    setRequirements((prev) =>
      prev.map((r) => (r.id === id ? { ...r, completed } : r))
    );
    await fetch("/api/college/requirements", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, completed }),
    });
  }, []);

  // ── Delete requirement ──
  const deleteRequirement = useCallback(async (id: string) => {
    const res = await fetch("/api/college/requirements", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setRequirements((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // ── Seed default requirements ──
  const seedDefaults = useCallback(async (collegeId: string) => {
    const body = DEFAULT_REQUIREMENTS.map((r) => ({
      college_id: collegeId,
      requirement: r,
    }));
    const res = await fetch("/api/college/requirements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const data: CollegeRequirement[] = await res.json();
      setRequirements((prev) => [...prev, ...data]);
    }
  }, []);

  // ── Deadline CRUD ──
  const addDeadline = useCallback(
    async (d: { college_id: string; type: DeadlineType; deadline_date: string; notes: string | null }) => {
      const res = await fetch("/api/college/deadlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(d),
      });
      if (res.ok) {
        const saved: CollegeDeadline = await res.json();
        setDeadlines((prev) => [...prev, saved]);
      }
    },
    []
  );

  const deleteDeadline = useCallback(async (id: string) => {
    const res = await fetch("/api/college/deadlines", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setDeadlines((prev) => prev.filter((d) => d.id !== id));
  }, []);

  // ── Essay CRUD ──
  const addEssay = useCallback(
    async (e: {
      college_id?: string;
      portal_id?: string;
      essay_type?: EssayType;
      prompt: string;
      word_limit: number | null;
    }) => {
      const res = await fetch("/api/college/essays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          college_id: e.college_id ?? null,
          portal_id: e.portal_id ?? null,
          essay_type: e.essay_type ?? "supplemental",
          prompt: e.prompt,
          word_limit: e.word_limit,
        }),
      });
      if (res.ok) {
        const saved: CollegeEssay = await res.json();
        setEssays((prev) => [saved, ...prev]);
      }
    },
    []
  );

  const updateEssay = useCallback(
    async (e: { id: string; status?: EssayStatus; content?: string; prompt?: string }) => {
      setEssays((prev) =>
        prev.map((es) => (es.id === e.id ? { ...es, ...e } : es))
      );
      await fetch("/api/college/essays", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(e),
      });
    },
    []
  );

  const deleteEssay = useCallback(async (id: string) => {
    const res = await fetch("/api/college/essays", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setEssays((prev) => prev.filter((e) => e.id !== id));
  }, []);

  // ── Portal management ──
  const linkPortal = useCallback(async (collegeId: string, portalId: string) => {
    const res = await fetch("/api/college/college-portals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ college_id: collegeId, portal_id: portalId }),
    });
    if (res.ok) {
      const saved: CollegePortal = await res.json();
      setCollegePortals((prev) => [...prev, saved]);
    }
  }, []);

  const unlinkPortal = useCallback(async (id: string) => {
    const res = await fetch("/api/college/college-portals", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) setCollegePortals((prev) => prev.filter((cp) => cp.id !== id));
  }, []);

  const createPortal = useCallback(async (name: string, slug: string) => {
    const res = await fetch("/api/college/portals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug }),
    });
    if (res.ok) {
      const saved: ApplicationPortal = await res.json();
      setPortals((prev) => [...prev, saved]);
      return saved;
    }
    return null;
  }, []);

  // ── Selection ──
  const handleSelect = (id: string) => {
    setSelectedId(id);
    setMobileShowDetail(true);
  };

  // ── Dashboard → college drill-in ──
  const handleDashboardSelectCollege = (id: string) => {
    setSelectedId(id);
    setView("colleges");
    setMobileShowDetail(true);
  };

  const selectedCollege = colleges.find((c) => c.id === selectedId) ?? null;

  // ── States ──
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ background: K.indigo }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
          </svg>
        </div>
        <div className="text-sm text-[#6E6C66]">Loading Colleges...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
        <div className="text-3xl">!</div>
        <div className="text-base font-bold text-[#1E1E1C]">Could not load data</div>
        <div className="max-w-[400px] text-[13px] text-[#6E6C66]">{error}</div>
      </div>
    );
  }

  const TABS: { id: ViewMode; label: string }[] = [
    { id: "dashboard", label: "Dashboard" },
    { id: "colleges", label: "My Colleges" },
  ];

  return (
    <div className="flex flex-col">
      {/* ── Tab bar ── */}
      <div className="mb-4 flex items-center gap-1 border-b border-[#E4E2DC] pb-3">
        {TABS.map((t) => {
          const active = view === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setView(t.id)}
              className="rounded-lg px-3 py-2 text-[13px] font-medium transition-colors"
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

      {/* ── Dashboard view ── */}
      {view === "dashboard" && (
        <CollegeDashboardView
          colleges={colleges}
          deadlines={deadlines}
          essays={essays}
          requirements={requirements}
          onToggleRequirement={toggleRequirement}
          onNavigateToColleges={() => setView("colleges")}
          onSelectCollege={handleDashboardSelectCollege}
          onUpdateStatus={updateStatus}
        />
      )}

      {/* ── My Colleges view (existing sidebar+detail) ── */}
      {view === "colleges" && (
        <div className="flex h-[calc(100vh-8rem)] overflow-hidden rounded-xl border border-[#E4E2DC]">
          {/* Mobile: toggle between sidebar and detail */}
          <div className="block w-full md:hidden">
            {!mobileShowDetail || !selectedCollege ? (
              <div className="h-full">
                <CollegeSidebar
                  colleges={colleges}
                  selectedId={selectedId}
                  onSelect={handleSelect}
                  onAddFromScorecard={addCollegeFromScorecard}
                  onAddManual={addCollegeManual}
                  onRemoveCollege={removeCollege}
                />
              </div>
            ) : (
              <div className="flex h-full flex-col">
                <button
                  onClick={() => setMobileShowDetail(false)}
                  className="flex items-center gap-1 border-b border-[#E4E2DC] px-4 py-2.5 text-[12px] font-medium text-[#6E6C66] hover:text-[#1E1E1C]"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                  All Colleges
                </button>
                <div className="flex-1 overflow-hidden">
                  <CollegeDetail
                    college={selectedCollege}
                    deadlines={deadlines}
                    essays={essays}
                    requirements={requirements}
                    portals={portals}
                    collegePortals={collegePortals}
                    onToggleRequirement={toggleRequirement}
                    onDeleteRequirement={deleteRequirement}
                    onSeedDefaults={seedDefaults}
                    onAddDeadline={addDeadline}
                    onDeleteDeadline={deleteDeadline}
                    onAddEssay={addEssay}
                    onUpdateEssay={updateEssay}
                    onDeleteEssay={deleteEssay}
                    onUpdateCollege={updateCollege}
                    onRemoveCollege={removeCollege}
                    onLinkPortal={linkPortal}
                    onUnlinkPortal={unlinkPortal}
                    onCreatePortal={createPortal}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Desktop: side-by-side */}
          <div className="hidden h-full w-[300px] shrink-0 md:block">
            <CollegeSidebar
              colleges={colleges}
              selectedId={selectedId}
              onSelect={(id) => setSelectedId(id)}
              onAddFromScorecard={addCollegeFromScorecard}
              onAddManual={addCollegeManual}
              onRemoveCollege={removeCollege}
            />
          </div>
          <div className="hidden h-full flex-1 md:block">
            {selectedCollege ? (
              <CollegeDetail
                college={selectedCollege}
                deadlines={deadlines}
                essays={essays}
                requirements={requirements}
                portals={portals}
                collegePortals={collegePortals}
                onToggleRequirement={toggleRequirement}
                onDeleteRequirement={deleteRequirement}
                onSeedDefaults={seedDefaults}
                onAddDeadline={addDeadline}
                onDeleteDeadline={deleteDeadline}
                onAddEssay={addEssay}
                onUpdateEssay={updateEssay}
                onDeleteEssay={deleteEssay}
                onUpdateCollege={updateCollege}
                onRemoveCollege={removeCollege}
                onLinkPortal={linkPortal}
                onUnlinkPortal={unlinkPortal}
                onCreatePortal={createPortal}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#6E6C66]">
                Select a college to view details
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
