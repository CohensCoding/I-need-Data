import { NextResponse } from "next/server";
import type { DatasetResult, DatasetSource, SearchResponse } from "@/lib/types";
import { searchGitHub } from "@/lib/sources/github";

export const runtime = "nodejs";

type CacheEntry = { expiresAt: number; value: SearchResponse };
const cache = new Map<string, CacheEntry>();

function nowMs() {
  return Date.now();
}

function scoreResults(query: string, results: DatasetResult[]) {
  const tokens = query
    .toLowerCase()
    .split(/\s+/g)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);

  return results
    .map((r) => {
      const hay = `${r.title} ${r.description} ${r.tags.join(" ")}`.toLowerCase();
      const overlap = tokens.filter((t) => hay.includes(t)).length;
      const keywordScore = tokens.length ? overlap / tokens.length : 0;
      const popularity = r.popularity ?? 0;
      const relevanceScore = Math.min(1, 0.75 * keywordScore + 0.25 * popularity);
      return { ...r, relevanceScore };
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

    const sourceErrors: { source: DatasetSource; error: string }[] = [];

    const searches: Array<{
      source: DatasetSource;
      run: () => Promise<DatasetResult[]>;
    }> = [
      { source: "github", run: () => searchGitHub(trimmed) },
      // Other sources will be added next; keep fan-out shape stable.
      { source: "kaggle", run: async () => [] },
      { source: "huggingface", run: async () => [] },
      { source: "datagov", run: async () => [] },
      { source: "zenodo", run: async () => [] },
    ];

    const settled = await Promise.allSettled(
      searches.map(async ({ source, run }) => {
        try {
          return { source, results: await run() };
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Unknown error";
          throw new Error(`${source}: ${msg}`);
        }
      }),
    );

    const combined: DatasetResult[] = [];
    for (const s of settled) {
      if (s.status === "fulfilled") {
        combined.push(...s.value.results);
      } else {
        // searchGitHub already returns [] on rate-limit/timeout; this is for unexpected failures.
        const raw = s.reason instanceof Error ? s.reason.message : String(s.reason);
        const match = raw.match(/^(kaggle|huggingface|github|datagov|zenodo):\s*(.*)$/);
        if (match) {
          sourceErrors.push({ source: match[1] as DatasetSource, error: match[2] });
        } else {
          sourceErrors.push({ source: "github", error: raw });
        }
      }
    }

    const results = scoreResults(trimmed, combined);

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

