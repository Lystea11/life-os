"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Calendar, dateFnsLocalizer, type SlotInfo } from "react-big-calendar";
import type { Event as RBCEvent, View } from "react-big-calendar";
import { format, parse, startOfWeek as dfnsStartOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import { S, DAYS_SHORT, MONTHS } from "./constants";
import { EventDrawer, type ScheduleEvent, type SlotDefaults } from "./event-drawer";
import { useIsMobile } from "@/components/modules/finance/hooks";
import "./schedule-calendar.css";

type ViewMode = "day" | "week";

/* ─── date-fns localizer ───────────────────────────────────────────────── */

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => dfnsStartOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales,
});

/* ─── Helpers ──────────────────────────────────────────────────────────── */

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

function startOfWeek(d: Date): Date {
  const s = new Date(d);
  s.setDate(s.getDate() - s.getDay());
  s.setHours(0, 0, 0, 0);
  return s;
}

function weekRange(anchor: Date) {
  const s = startOfWeek(anchor);
  const e = addDays(s, 6);
  return { from: s.toISOString(), to: addDays(e, 1).toISOString() };
}

function dayRange(anchor: Date) {
  const s = new Date(anchor);
  s.setHours(0, 0, 0, 0);
  const e = new Date(anchor);
  e.setHours(23, 59, 59, 999);
  return { from: s.toISOString(), to: e.toISOString() };
}

function eventColor(ev: ScheduleEvent): string {
  return ev.color || (ev.source === "notion" ? "#5A7FA8" : "#6E6C66");
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/* ─── Calendar event type ──────────────────────────────────────────────── */

interface CalendarEvent extends RBCEvent {
  resource: ScheduleEvent;
}

function toCalendarEvents(events: ScheduleEvent[]): CalendarEvent[] {
  return events.map((ev) => ({
    title: ev.title,
    start: new Date(ev.start_time),
    end: new Date(ev.end_time),
    allDay: ev.all_day,
    resource: ev,
  }));
}

/* ─── Custom event component ───────────────────────────────────────────── */

function CustomEvent({ event }: { event: CalendarEvent }) {
  const start = event.start as Date;
  const end = event.end as Date;
  const fmtTime = (d: Date) =>
    d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  return (
    <div className="leading-tight">
      <div className="truncate text-[11px] font-semibold text-[#1E1E1C]">
        {event.title}
      </div>
      {!event.allDay && (
        <div className="truncate text-[10px] text-[#6E6C66]">
          {fmtTime(start)} – {fmtTime(end)}
        </div>
      )}
    </div>
  );
}

/* ─── Event style getter ───────────────────────────────────────────────── */

function eventPropGetter(event: CalendarEvent) {
  const color = eventColor(event.resource);
  return {
    style: {
      background: `${color}22`,
      borderLeft: `3px solid ${color}`,
      color: "#1E1E1C",
    },
  };
}

/* ─── Shell ─────────────────────────────────────────────────────────────── */

interface GoogleAccount {
  id: string;
  google_email: string;
  last_synced_at: string | null;
}

export function ScheduleShell() {
  const m = useIsMobile();
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<ViewMode>(m ? "day" : "week");
  const [anchor, setAnchor] = useState(new Date());

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);
  const [slotDefaults, setSlotDefaults] = useState<SlotDefaults | null>(null);

  const [googleAccounts, setGoogleAccounts] = useState<GoogleAccount[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Switch to day view on mobile
  useEffect(() => { if (m) setView("day"); }, [m]);

  // Fetch connected Google accounts, then auto-sync if just connected
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/schedule/google-sync");
        if (!res.ok) return;
        const accounts: GoogleAccount[] = await res.json();
        if (cancelled) return;
        setGoogleAccounts(accounts);

        // Auto-sync after fresh OAuth connection
        const params = new URLSearchParams(window.location.search);
        if (params.get("connected") === "true" && accounts.length > 0) {
          window.history.replaceState({}, "", window.location.pathname);
          setSyncing(true);
          const syncRes = await fetch("/api/schedule/google-sync", { method: "POST" });
          if (!syncRes.ok) {
            const body = await syncRes.json().catch(() => ({}));
            console.error("Auto-sync failed:", body);
          }
          if (!cancelled) {
            setSyncing(false);
            setRefreshKey((k) => k + 1); // trigger event re-fetch
          }
        }
      } catch {
        // ignore
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ── Fetch events ──
  const fetchEvents = useCallback(async () => {
    try {
      const range = view === "week" ? weekRange(anchor) : dayRange(anchor);
      const res = await fetch(`/api/schedule/events?from=${range.from}&to=${range.to}`);
      if (!res.ok) throw new Error("Failed to load events");
      setEvents(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor, view, refreshKey]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  // ── Sync from all sources ──
  const handleSync = useCallback(async () => {
    setSyncing(true);
    setError(null);
    try {
      const gRes = await fetch("/api/schedule/google-sync", { method: "POST" });
      if (!gRes.ok) {
        const body = await gRes.json().catch(() => ({}));
        throw new Error(body.error ?? `Google sync failed (${gRes.status})`);
      }
      await fetchEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed");
    } finally {
      setSyncing(false);
    }
  }, [fetchEvents]);

  // ── Disconnect Google account ──
  const handleDisconnect = useCallback(async (accountId: string) => {
    await fetch("/api/schedule/google-sync", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: accountId }),
    });
    setGoogleAccounts((prev) => prev.filter((a) => a.id !== accountId));
    fetchEvents();
  }, [fetchEvents]);

  // ── CRUD ──
  const handleSave = useCallback(async (ev: Omit<ScheduleEvent, "id" | "source" | "notion_page_id">, isEdit: boolean) => {
    const method = isEdit ? "PATCH" : "POST";
    const body = isEdit && editingEvent ? { ...ev, id: editingEvent.id } : ev;
    await fetch("/api/schedule/events", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    fetchEvents();
  }, [editingEvent, fetchEvents]);

  const handleDelete = useCallback(async (id: string) => {
    await fetch("/api/schedule/events", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    fetchEvents();
  }, [fetchEvents]);

  // ── Navigation ──
  const nav = (dir: -1 | 1) => {
    const days = view === "week" ? 7 : 1;
    setAnchor((a) => addDays(a, dir * days));
  };
  const goToday = () => setAnchor(new Date());

  // ── Derive week days (for header label only) ──
  const weekDays = useMemo(() => {
    const start = startOfWeek(anchor);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [anchor]);

  // ── Header label ──
  const headerLabel = useMemo(() => {
    if (view === "day") {
      return `${DAYS_SHORT[anchor.getDay()]}, ${MONTHS[anchor.getMonth()]} ${anchor.getDate()}, ${anchor.getFullYear()}`;
    }
    const s = weekDays[0];
    const e = weekDays[6];
    if (s.getMonth() === e.getMonth()) {
      return `${MONTHS[s.getMonth()]} ${s.getDate()} – ${e.getDate()}, ${s.getFullYear()}`;
    }
    return `${MONTHS[s.getMonth()]} ${s.getDate()} – ${MONTHS[e.getMonth()]} ${e.getDate()}, ${s.getFullYear()}`;
  }, [view, anchor, weekDays]);

  // ── Calendar events memo ──
  const calendarEvents = useMemo(() => toCalendarEvents(events), [events]);

  // ── Slot selection → open drawer with defaults ──
  const handleSelectSlot = useCallback((slotInfo: SlotInfo) => {
    const start = slotInfo.start;
    const end = slotInfo.end;
    const isAllDay = slotInfo.slots
      ? slotInfo.slots.length === 1 && start.getHours() === 0 && end.getHours() === 0
      : false;

    setSlotDefaults({
      date: `${start.getFullYear()}-${pad2(start.getMonth() + 1)}-${pad2(start.getDate())}`,
      startTime: `${pad2(start.getHours())}:${pad2(start.getMinutes())}`,
      endTime: `${pad2(end.getHours())}:${pad2(end.getMinutes())}`,
      allDay: isAllDay,
    });
    setEditingEvent(null);
    setDrawerOpen(true);
  }, []);

  // ── Event click → open drawer in edit mode ──
  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    setSlotDefaults(null);
    setEditingEvent(event.resource);
    setDrawerOpen(true);
  }, []);

  // ── View change handler ──
  const handleViewChange = useCallback((newView: View) => {
    if (newView === "day" || newView === "week") {
      setView(newView);
    }
  }, []);

  // ── Scroll-to time (8 AM) ──
  const scrollToTime = useMemo(() => new Date(0, 0, 0, 8, 0, 0), []);

  // ── Loading ──
  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-sm text-[#6E6C66]">Loading schedule…</div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-xl border border-[#E4E2DC]">
      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E4E2DC] px-4 py-3">
        {/* Nav */}
        <button onClick={() => nav(-1)} className="rounded-md p-1.5 text-[#6E6C66] hover:bg-[#ECEAE5] hover:text-[#1E1E1C]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        <button onClick={() => nav(1)} className="rounded-md p-1.5 text-[#6E6C66] hover:bg-[#ECEAE5] hover:text-[#1E1E1C]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
        </button>
        <button onClick={goToday} className="rounded-md border border-[#E4E2DC] px-2.5 py-1 text-xs font-semibold text-[#3C3B38] hover:bg-[#ECEAE5]">
          Today
        </button>

        <span className="ml-1 text-sm font-semibold text-[#1E1E1C]">{headerLabel}</span>

        <div className="ml-auto flex items-center gap-2">
          {/* View toggle (desktop only) */}
          {!m && (
            <div className="flex rounded-md border border-[#E4E2DC]">
              {(["day", "week"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className="px-3 py-1.5 text-xs font-semibold capitalize transition-colors"
                  style={{
                    background: view === v ? S.blue : "transparent",
                    color: view === v ? "#fff" : S.muted,
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          )}

          {/* Google Calendar connect/sync */}
          {googleAccounts.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleSync}
                disabled={syncing}
                className="flex items-center gap-1.5 rounded-md border border-[#E4E2DC] px-3 py-1.5 text-xs font-semibold text-[#3C3B38] hover:bg-[#ECEAE5] disabled:opacity-50"
              >
                <svg
                  width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className={syncing ? "animate-spin" : ""}
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                {syncing ? "Syncing…" : "Sync"}
              </button>
              <div className="group relative">
                <button className="rounded-md border border-[#E4E2DC] px-2 py-1.5 text-[10px] text-[#6E6C66] hover:bg-[#ECEAE5]">
                  {googleAccounts.length} connected
                </button>
                <div className="absolute right-0 top-full z-50 mt-1 hidden min-w-[220px] rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] p-2 shadow-xl group-hover:block">
                  {googleAccounts.map((a) => (
                    <div key={a.id} className="flex items-center justify-between gap-2 rounded px-2 py-1.5 text-[11px]">
                      <span className="truncate text-[#3C3B38]">{a.google_email}</span>
                      <button
                        onClick={() => handleDisconnect(a.id)}
                        className="shrink-0 text-[#A06060] hover:text-[#A06060]"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <a
                    href="/api/auth/google-calendar/authorize"
                    className="mt-1 block rounded px-2 py-1.5 text-center text-[11px] font-semibold text-[#5A7FA8] hover:bg-[#ECEAE5]"
                  >
                    + Add another account
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <a
              href="/api/auth/google-calendar/authorize"
              className="flex items-center gap-1.5 rounded-md border border-[#E4E2DC] px-3 py-1.5 text-xs font-semibold text-[#3C3B38] hover:bg-[#ECEAE5]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Connect Google Calendar
            </a>
          )}

          {/* Add event */}
          <button
            onClick={() => { setSlotDefaults(null); setEditingEvent(null); setDrawerOpen(true); }}
            className="rounded-md px-3 py-1.5 text-xs font-bold text-white"
            style={{ background: S.blue }}
          >
            + Event
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="border-b border-[#A06060]/20 bg-[#F0E4E4] px-4 py-2 text-[13px] text-[#A06060]">
          {error}
          <button onClick={() => setError(null)} className="ml-2 underline">Dismiss</button>
        </div>
      )}

      {/* ── Calendar body ── */}
      <div className="flex-1 overflow-hidden">
        <Calendar<CalendarEvent>
          localizer={localizer}
          events={calendarEvents}
          view={view}
          date={anchor}
          onNavigate={setAnchor}
          onView={handleViewChange}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          step={30}
          timeslots={2}
          toolbar={false}
          eventPropGetter={eventPropGetter}
          components={{ event: CustomEvent }}
          scrollToTime={scrollToTime}
          style={{ height: "100%" }}
        />
      </div>

      {/* Drawer */}
      <EventDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setSlotDefaults(null); }}
        onSave={handleSave}
        onDelete={handleDelete}
        existing={editingEvent}
        defaults={slotDefaults}
      />
    </div>
  );
}
