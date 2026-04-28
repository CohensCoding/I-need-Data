import { NextResponse } from "next/server";
import type { DatasetResult, DatasetSource, SearchResponse } from "@/lib/types";

export const runtime = "nodejs";

type CacheEntry = { expiresAt: number; value: SearchResponse };
const cache = new Map<string, CacheEntry>();

function nowMs() {
  return Date.now();
}

function mockResults(query: string): DatasetResult[] {
  const base: DatasetResult[] = [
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
    },
  ];

  const tokens = query
    .toLowerCase()
    .split(/\s+/g)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);

  return base
    .map((r) => {
      const hay = `${r.title} ${r.description} ${r.tags.join(" ")}`.toLowerCase();
      const overlap = tokens.filter((t) => hay.includes(t)).length;
      const score = tokens.length ? overlap / tokens.length : 0;
      return { ...r, relevanceScore: Math.min(1, Math.max(score, 0.15)) };
    })
    .sort((a, b) => (b.relevanceScore ?? 0) - (a.relevanceScore ?? 0));
}

async function parseBody(req: Request): Promise<{ query: string }> {
  const ct = req.headers.get("content-type") ?? "";
  if (!ct.includes("application/json")) {
    throw new Error("Expected application/json body.");
  }
  const body: unknown = await req.json();
  if (
    typeof body !== "object" ||
    body === null ||
    !("query" in body) ||
    typeof (body as { query?: unknown }).query !== "string"
  ) {
    throw new Error("Body must be: { query: string }");
  }
  return { query: (body as { query: string }).query };
}

export async function POST(req: Request) {
  const start = nowMs();

  try {
    const { query } = await parseBody(req);
    const trimmed = query.trim();
    if (!trimmed) {
      return NextResponse.json(
        {
          query,
          results: [],
          sourceErrors: [],
          totalDuration: nowMs() - start,
        } satisfies SearchResponse,
        { status: 200 },
      );
    }

    const key = trimmed.toLowerCase();
    const existing = cache.get(key);
    const t = nowMs();
    if (existing && existing.expiresAt > t) {
      return NextResponse.json(existing.value, {
        status: 200,
        headers: { "x-cache": "hit" },
      });
    }

    const results = mockResults(trimmed);
    const sourceErrors: { source: DatasetSource; error: string }[] = [];

    const payload: SearchResponse = {
      query: trimmed,
      results,
      sourceErrors,
      totalDuration: nowMs() - start,
    };

    cache.set(key, { value: payload, expiresAt: t + 5 * 60 * 1000 });

    return NextResponse.json(payload, {
      status: 200,
      headers: { "x-cache": "miss" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      {
        error: message,
      },
      { status: 400 },
    );
  }
}

