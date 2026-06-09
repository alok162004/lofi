import { Skeleton } from "@/components/ui/skeleton";

export default function ReportsLoading() {
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-44 rounded-lg bg-zinc-100" />
        <Skeleton className="h-4 w-72 rounded bg-zinc-100" />
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 border-b border-zinc-100 pb-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-32 rounded-t-lg bg-zinc-100" />
        ))}
      </div>

      {/* Date range filter */}
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-40 rounded-lg bg-zinc-100" />
        <Skeleton className="h-10 w-8 rounded-lg bg-zinc-100" />
        <Skeleton className="h-10 w-40 rounded-lg bg-zinc-100" />
        <Skeleton className="h-10 w-28 rounded-lg bg-zinc-100" />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm space-y-3">
            <Skeleton className="h-3 w-28 rounded bg-zinc-100" />
            <Skeleton className="h-8 w-32 rounded bg-zinc-100" />
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white border border-zinc-100 rounded-xl p-6 shadow-sm">
        <Skeleton className="h-5 w-40 rounded mb-4 bg-zinc-100" />
        <Skeleton className="h-[260px] w-full rounded-lg bg-zinc-50" />
      </div>

      {/* Data table */}
      <div className="bg-white border border-zinc-100 rounded-xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-4 px-4 py-3 border-b border-zinc-100 bg-zinc-50">
          {[120, 100, 100, 80, 80, 80].map((w, i) => (
            <Skeleton key={i} className="h-3 rounded bg-zinc-200" style={{ width: w }} />
          ))}
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4 border-b border-zinc-50 last:border-0">
            <Skeleton className="h-4 w-32 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-28 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-24 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-20 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-20 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-20 ml-auto rounded bg-zinc-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
