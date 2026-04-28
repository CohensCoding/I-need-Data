"use client";

import { useId } from "react";

export function SearchBar({
  query,
  onChange,
  onSubmit,
  disabled,
}: {
  query: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}) {
  const id = useId();

  return (
    <div className="w-full">
      <label htmlFor={id} className="sr-only">
        Describe what you’re trying to build
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <input
          id={id}
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Describe what you're trying to build..."
          className={[
            "h-12 w-full rounded-2xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 shadow-sm",
            "placeholder:text-zinc-400",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20",
          ].join(" ")}
          disabled={disabled}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSubmit();
          }}
        />
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled || !query.trim()}
          className={[
            "h-12 shrink-0 rounded-2xl px-5 text-sm font-medium shadow-sm transition",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20",
            disabled || !query.trim()
              ? "bg-zinc-200 text-zinc-500"
              : "bg-zinc-900 text-white hover:bg-zinc-800",
          ].join(" ")}
        >
          Search datasets
        </button>
      </div>
    </div>
  );
}

