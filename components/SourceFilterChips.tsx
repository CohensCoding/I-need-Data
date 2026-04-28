import type { DatasetSource } from "@/lib/types";

const ORDER: DatasetSource[] = [
  "kaggle",
  "huggingface",
  "github",
  "datagov",
  "zenodo",
];

const LABEL: Record<DatasetSource, string> = {
  kaggle: "Kaggle",
  huggingface: "Hugging Face",
  github: "GitHub",
  datagov: "data.gov",
  zenodo: "Zenodo",
};

export function SourceFilterChips({
  enabledSources,
  counts,
  onToggle,
}: {
  enabledSources: Set<DatasetSource>;
  counts: Partial<Record<DatasetSource, number>>;
  onToggle: (source: DatasetSource) => void;
}) {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {ORDER.map((s) => {
        const active = enabledSources.has(s);
        const count = counts[s] ?? 0;

        return (
          <button
            key={s}
            type="button"
            onClick={() => onToggle(s)}
            className={[
              "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm ring-1 ring-inset transition",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20",
              active
                ? "bg-zinc-900 text-white ring-zinc-900"
                : "bg-white text-zinc-700 ring-zinc-200 hover:bg-zinc-50",
            ].join(" ")}
            aria-pressed={active}
          >
            <span>{LABEL[s]}</span>
            <span
              className={[
                "rounded-full px-2 py-0.5 text-xs",
                active ? "bg-white/15 text-white" : "bg-zinc-100 text-zinc-600",
              ].join(" ")}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

