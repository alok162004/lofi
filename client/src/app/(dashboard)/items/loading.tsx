import { Skeleton } from "@/components/ui/skeleton";

export default function ItemsLoading() {
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-36 rounded-lg bg-zinc-100" />
          <Skeleton className="h-4 w-52 rounded bg-zinc-100" />
        </div>
        <Skeleton className="h-10 w-32 rounded-lg bg-zinc-100" />
      </div>

      {/* Filter row */}
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-64 rounded-lg bg-zinc-100" />
        <Skeleton className="h-10 w-32 rounded-lg bg-zinc-100" />
        <Skeleton className="h-10 w-32 rounded-lg bg-zinc-100" />
      </div>

      {/* Table */}
      <div className="bg-white border border-zinc-100 rounded-xl shadow-sm overflow-hidden">
        {/* Table header */}
        <div className="flex items-center gap-4 px-4 py-3 border-b border-zinc-100 bg-zinc-50">
          {[100, 140, 80, 80, 80, 80, 80].map((w, i) => (
            <Skeleton key={i} className={`h-3 w-${w === 80 ? "20" : w} rounded bg-zinc-200`} style={{ width: w }} />
          ))}
        </div>

        {/* Rows */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 px-4 py-4 border-b border-zinc-50 last:border-0"
          >
            <Skeleton className="h-4 w-24 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-36 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-16 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-20 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-20 rounded bg-zinc-100" />
            <Skeleton className="h-4 w-20 rounded bg-zinc-100" />
            <Skeleton className="h-6 w-20 rounded-full bg-zinc-100" />
            <div className="ml-auto flex gap-2">
              <Skeleton className="h-8 w-16 rounded-lg bg-zinc-100" />
              <Skeleton className="h-8 w-16 rounded-lg bg-zinc-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
