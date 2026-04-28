"use client";

import { useMemo, useState } from "react";
import type { DatasetResult, DatasetSource } from "@/lib/types";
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

const MOCK_RESULTS: DatasetResult[] = [
  {
    id: "nba-player-stats",
    source: "kaggle",
    title: "NBA Player Stats (Seasons 2013–2024)",
    description:
      "Per-player box score and advanced stats by season. Useful for time-series modeling, player similarity, and trend analysis.",
    url: "https://www.kaggle.com/datasets",
    tags: ["sports", "nba", "stats", "time-series"],
    lastUpdated: "2025-12-01",
    size: "120k rows",
    popularity: 0.82,
    relevanceScore: 0.92,
  },
  {
    id: "cc-fraud-imbalanced",
    source: "huggingface",
    title: "Credit Card Fraud Detection (Imbalanced)",
    description:
      "A classic imbalanced classification dataset for fraud detection benchmarks. Includes anonymized features and labels.",
    url: "https://huggingface.co/datasets",
    tags: ["finance", "fraud", "classification", "imbalanced"],
    lastUpdated: "2025-09-10",
    size: "284k rows",
    popularity: 0.76,
    relevanceScore: 0.88,
  },
  {
    id: "awesome-public-datasets",
    source: "github",
    title: "Awesome Public Datasets",
    description:
      "A curated list of (mostly) free, high-quality public datasets organized by domain. Great starting point for discovery.",
    url: "https://github.com/awesomedata/awesome-public-datasets",
    tags: ["catalog", "links", "curated"],
    lastUpdated: "2026-02-15",
    popularity: 0.95,
    relevanceScore: 0.71,
  },
  {
    id: "climate-data-gov",
    source: "datagov",
    title: "NOAA Climate Data",
    description:
      "Climate observations and derived products from NOAA. Useful for climate research, anomaly detection, and forecasting.",
    url: "https://catalog.data.gov/dataset",
    tags: ["government", "climate", "noaa"],
    lastUpdated: "2026-01-05",
    relevanceScore: 0.63,
  },
  {
    id: "zenodo-genomics",
    source: "zenodo",
    title: "Genomics Benchmark Datasets",
    description:
      "Research datasets and supplementary material for genomics benchmarks; includes metadata and citations.",
    url: "https://zenodo.org/search",
    tags: ["science", "genomics", "research"],
    lastUpdated: "2025-11-20",
    relevanceScore: 0.58,
  },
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

  async function runMockSearch() {
    const q = query.trim();
    if (!q) return;

    setLoading(true);
    setError(null);

    await new Promise((r) => setTimeout(r, 450));

    const tokens = q
      .toLowerCase()
      .split(/\s+/g)
      .filter((t) => t.length >= 3);

    const scored = MOCK_RESULTS.map((r) => {
      const hay = `${r.title} ${r.description} ${r.tags.join(" ")}`.toLowerCase();
      const overlap = tokens.filter((t) => hay.includes(t)).length;
      const score = tokens.length ? overlap / tokens.length : 0;
      return { ...r, relevanceScore: Math.max(r.relevanceScore ?? 0, score) };
    }).sort((a, b) => (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0));

    setResults(scored);
    setLoading(false);
  }

  return (
    <div className="w-full">
      <SearchBar
        query={query}
        onChange={setQuery}
        onSubmit={runMockSearch}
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

