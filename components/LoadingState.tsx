export function LoadingState() {
  return (
    <div className="mt-8 space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-zinc-200 bg-white p-5"
        >
          <div className="flex items-center gap-2">
            <div className="h-6 w-24 rounded-full bg-zinc-100" />
            <div className="h-4 w-20 rounded bg-zinc-100" />
          </div>
          <div className="mt-4 h-5 w-2/3 rounded bg-zinc-100" />
          <div className="mt-3 h-4 w-full rounded bg-zinc-100" />
          <div className="mt-2 h-4 w-5/6 rounded bg-zinc-100" />
          <div className="mt-4 flex gap-2">
            <div className="h-6 w-16 rounded-full bg-zinc-100" />
            <div className="h-6 w-20 rounded-full bg-zinc-100" />
            <div className="h-6 w-14 rounded-full bg-zinc-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

