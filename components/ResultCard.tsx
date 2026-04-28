import type { DatasetResult, DatasetSource } from "@/lib/types";

const SOURCE_META: Record<
  DatasetSource,
  { label: string; badgeClass: string }
> = {
  kaggle: { label: "Kaggle", badgeClass: "bg-sky-50 text-sky-700 ring-sky-200" },
  huggingface: {
    label: "Hugging Face",
    badgeClass: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  github: {
    label: "GitHub",
    badgeClass: "bg-zinc-100 text-zinc-800 ring-zinc-200",
  },
  datagov: {
    label: "data.gov",
    badgeClass: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  },
  zenodo: {
    label: "Zenodo",
    badgeClass: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  },
};

function truncate(text: string, max = 200) {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1)}…`;
}

export function ResultCard({ result }: { result: DatasetResult }) {
  const meta = SOURCE_META[result.source];

  return (
    <a
      href={result.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
        {typeof result.relevanceScore === "number" ? (
          <span className="text-xs text-zinc-500">
            Relevance {Math.round(result.relevanceScore * 100)}%
          </span>
        ) : null}
      </div>

      <div className="mt-3">
        <h3 className="text-base font-semibold tracking-tight text-zinc-900 group-hover:underline">
          {result.title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          {truncate(result.description || "No description provided.")}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-600">
        {result.tags?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {result.tags.slice(0, 6).map((t) => (
              <span
                key={t}
                className="rounded-full bg-zinc-50 px-2 py-1 ring-1 ring-inset ring-zinc-200"
              >
                {t}
              </span>
            ))}
          </div>
        ) : null}

        {result.size ? <span>{result.size}</span> : null}
        {result.lastUpdated ? (
          <span>
            Updated{" "}
            {new Date(result.lastUpdated).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "2-digit",
            })}
          </span>
        ) : null}
      </div>
    </a>
  );
}

