"use client";

import { useState, useEffect, useRef } from "react";
import type { ScorecardSearchResult } from "@/types/college";
import { K, OWNERSHIP_LABELS } from "./constants";

interface Props {
  existingScorecardIds: Set<number>;
  onAdd: (result: ScorecardSearchResult) => void;
}

export function CollegeSearch({ existingScorecardIds, onAdd }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ScorecardSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/college/search?q=${encodeURIComponent(trimmed)}`);
        if (!res.ok) throw new Error("Search failed");
        const data: ScorecardSearchResult[] = await res.json();
        setResults(data);
        setOpen(true);
      } catch {
        setError("Search failed");
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const handleAdd = (result: ScorecardSearchResult) => {
    onAdd(result);
    setQuery("");
    setOpen(false);
    setResults([]);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <svg
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6E6C66]"
          width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search US colleges…"
          className="w-full rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] py-2 pl-8 pr-3 text-[12px] text-[#3C3B38] outline-none placeholder:text-[#AEABA5] focus:border-[#5A7FA8]/50"
        />
        {loading && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
            <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#E4E2DC] border-t-[#5A7FA8]" />
          </div>
        )}
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[280px] overflow-y-auto rounded-lg border border-[#E4E2DC] bg-[#FFFFFF] shadow-xl">
          {error && (
            <div className="px-3 py-4 text-center text-[11px] text-[#A06060]">{error}</div>
          )}
          {!error && results.length === 0 && !loading && (
            <div className="px-3 py-4 text-center text-[11px] text-[#6E6C66]">No results found</div>
          )}
          {results.map((r) => {
            const alreadyAdded = existingScorecardIds.has(r.id);
            return (
              <div
                key={r.id}
                className="flex items-center gap-2 border-b border-[#ECEAE5] px-3 py-2.5 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12px] font-semibold text-[#3C3B38]">{r.name}</div>
                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-[#6E6C66]">
                    <span>{r.city}, {r.state}</span>
                    {r.acceptance_rate != null && (
                      <span
                        className="rounded-full px-1.5 py-0.5 text-[9px] font-bold"
                        style={{ background: K.indigoLight, color: K.indigoDark }}
                      >
                        {(r.acceptance_rate * 100).toFixed(0)}%
                      </span>
                    )}
                    <span className="text-[#AEABA5]">{OWNERSHIP_LABELS[r.ownership] ?? ""}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleAdd(r)}
                  disabled={alreadyAdded}
                  className="shrink-0 rounded-md px-2.5 py-1 text-[10px] font-bold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ background: alreadyAdded ? K.muted : K.indigo }}
                >
                  {alreadyAdded ? "Added" : "Add"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
