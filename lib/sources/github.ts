import type { DatasetResult } from "@/lib/types";

type GitHubRepoSearchResponse = {
  items: Array<{
    id: number;
    full_name: string;
    description: string | null;
    html_url: string;
    stargazers_count: number;
    updated_at: string;
    topics?: string[];
  }>;
};

function normalizeStars(stars: number) {
  // Smoothly squish stars into 0..1 without requiring global max.
  // 0 -> 0, 100 -> ~0.5, 1k -> ~0.77, 10k -> ~0.91
  return 1 - 1 / (1 + Math.log10(1 + Math.max(0, stars)));
}

function buildQuery(userQuery: string) {
  const q = userQuery.trim();
  const inFields = "in:name,description,readme";
  const quality = "archived:false fork:false";
  return `${q} ${inFields} ${quality}`.trim();
}

async function fetchReposForTopic({
  query,
  topic,
  token,
  signal,
}: {
  query: string;
  topic: "dataset" | "datasets";
  token?: string;
  signal: AbortSignal;
}): Promise<GitHubRepoSearchResponse["items"]> {
  const q = `${query} topic:${topic}`.trim();

  const url = new URL("https://api.github.com/search/repositories");
  url.searchParams.set("q", q);
  url.searchParams.set("sort", "stars");
  url.searchParams.set("order", "desc");
  url.searchParams.set("per_page", "10");

  const res = await fetch(url, {
    method: "GET",
    signal,
    headers: {
      accept:
        "application/vnd.github+json, application/vnd.github.mercy-preview+json",
      "user-agent": "i-need-data",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      "x-github-api-version": "2022-11-28",
    },
  });

  if (res.status === 403) {
    const remaining = res.headers.get("x-ratelimit-remaining");
    const reset = res.headers.get("x-ratelimit-reset");
    console.warn(
      `[github] 403 (likely rate-limited). remaining=${remaining ?? "?"} reset=${reset ?? "?"}`,
    );
    return [];
  }

  if (!res.ok) {
    let details = "";
    try {
      const body = (await res.json()) as { message?: unknown };
      if (body?.message) details = ` (${String(body.message)})`;
    } catch {
      // ignore
    }
    console.warn(
      `[github] non-OK response: ${res.status} ${res.statusText}${details}`,
    );
    return [];
  }

  const data = (await res.json()) as GitHubRepoSearchResponse;
  return Array.isArray(data.items) ? data.items : [];
}

export async function searchGitHub(query: string): Promise<DatasetResult[]> {
  const token = process.env.GITHUB_TOKEN;
  const qBase = buildQuery(query);
  if (!qBase) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const [a, b] = await Promise.all([
      fetchReposForTopic({
        query: qBase,
        topic: "dataset",
        token,
        signal: controller.signal,
      }),
      fetchReposForTopic({
        query: qBase,
        topic: "datasets",
        token,
        signal: controller.signal,
      }),
    ]);

    const byId = new Map<number, GitHubRepoSearchResponse["items"][number]>();
    for (const repo of [...a, ...b]) byId.set(repo.id, repo);

    const merged = [...byId.values()]
      .sort((x, y) => y.stargazers_count - x.stargazers_count)
      .slice(0, 10);

    return merged.map((repo) => {
      const topics = repo.topics ?? [];
      return {
        id: String(repo.id),
        source: "github",
        title: repo.full_name,
        description: repo.description ?? "",
        url: repo.html_url,
        tags: topics,
        topics,
        stars: repo.stargazers_count,
        updatedAt: repo.updated_at,
        lastUpdated: repo.updated_at,
        popularity: normalizeStars(repo.stargazers_count),
      };
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      console.warn("[github] request timed out after 5s");
      return [];
    }
    console.warn("[github] request failed", err);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

