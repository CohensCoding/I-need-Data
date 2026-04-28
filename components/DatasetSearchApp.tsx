"use client";

import { useMemo, useState } from "react";
import type { DatasetResult, DatasetSource, SearchResponse } from "@/lib/types";
import { SearchBar } from "@/components/SearchBar";
import { SourceFilterChips } from "@/components/SourceFilterChips";
import { ResultsList } from "@/components/ResultsList";
import { LoadingState } from "@/components/LoadingState";

const ALL_SOURCES: DatasetSource[] = [
  "kaggle",
  "huggingface",
  "github",
  "datagov",
  "zenodo",
];

export function DatasetSearchApp() {
  const [query, setQuery] = useState("");
  const [enabledSources, setEnabledSources] = useState<Set<DatasetSource>>(
    () => new Set(ALL_SOURCES),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<DatasetResult[]>([]);

  const counts = useMemo(() => {
    const c: Partial<Record<DatasetSource, number>> = {};
    for (const r of results) c[r.source] = (c[r.source] ?? 0) + 1;
    return c;
  }, [results]);

  const visibleResults = useMemo(
    () => results.filter((r) => enabledSources.has(r.source)),
    [results, enabledSources],
  );

  function onToggleSource(source: DatasetSource) {
    setEnabledSources((prev) => {
      const next = new Set(prev);
      if (next.has(source)) next.delete(source);
      else next.add(source);
      return next;
    });
  }

  async function runSearch() {
    const q = query.trim();
    if (!q) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: q }),
      });

      const data: unknown = await res.json();
      if (!res.ok) {
        const msg =
          typeof data === "object" && data && "error" in data
            ? String((data as { error?: unknown }).error ?? "Request failed")
            : "Request failed";
        throw new Error(msg);
      }

      const payload = data as SearchResponse;
      setResults(payload.results ?? []);
    } catch (e) {
      setResults([]);
      setError(e instanceof Error ? e.message : "Search failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <SearchBar
        query={query}
        onChange={setQuery}
        onSubmit={runSearch}
        disabled={loading}
      />

      <SourceFilterChips
        enabledSources={enabledSources}
        counts={counts}
        onToggle={onToggleSource}
      />

      {loading ? <LoadingState /> : null}

      {!loading && error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      ) : null}

      {!loading && !error && query.trim() && !visibleResults.length ? (
        <div className="mt-10 rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700">
          No results yet. Try a more specific query (entities, time range, and
          domain keywords).
        </div>
      ) : null}

      {!loading && visibleResults.length ? (
        <ResultsList results={visibleResults} />
      ) : null}

      {!query.trim() && !loading ? (
        <div className="mt-10 rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-700">
          Try:{" "}
          <button
            type="button"
            className="font-medium text-zinc-900 underline underline-offset-4"
            onClick={() =>
              setQuery("NBA player stats by season for the last 10 years")
            }
          >
            NBA player stats by season for the last 10 years
          </button>{" "}
          or{" "}
          <button
            type="button"
            className="font-medium text-zinc-900 underline underline-offset-4"
            onClick={() =>
              setQuery("credit card fraud detection with imbalanced classes")
            }
          >
            credit card fraud detection with imbalanced classes
          </button>
          .
        </div>
      ) : null}
    </div>
  );
}

