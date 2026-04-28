import type { DatasetResult } from "@/lib/types";
import { ResultCard } from "@/components/ResultCard";

export function ResultsList({ results }: { results: DatasetResult[] }) {
  if (!results.length) return null;

  return (
    <div className="mt-6 space-y-4">
      {results.map((r) => (
        <ResultCard key={`${r.source}:${r.id}`} result={r} />
      ))}
    </div>
  );
}

