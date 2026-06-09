import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-8 animate-pulse">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64 rounded-lg bg-zinc-100" />
          <Skeleton className="h-4 w-48 rounded bg-zinc-100" />
        </div>
        <Skeleton className="h-10 w-36 rounded-lg bg-zinc-100" />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-32 rounded bg-zinc-100" />
              <Skeleton className="h-8 w-8 rounded-lg bg-zinc-100" />
            </div>
            <Skeleton className="h-8 w-28 rounded bg-zinc-100" />
            <Skeleton className="h-3 w-24 rounded bg-zinc-100" />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-zinc-100 rounded-xl p-6 shadow-sm">
          <Skeleton className="h-5 w-40 rounded mb-4 bg-zinc-100" />
          <Skeleton className="h-[300px] w-full rounded-lg bg-zinc-50" />
        </div>
        <div className="bg-white border border-zinc-100 rounded-xl p-6 shadow-sm space-y-3">
          <Skeleton className="h-5 w-32 rounded bg-zinc-100" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-lg bg-zinc-50" />
          ))}
        </div>
      </div>

      {/* Recent invoices table */}
      <div className="bg-white border border-zinc-100 rounded-xl p-6 shadow-sm">
        <Skeleton className="h-5 w-48 rounded mb-4 bg-zinc-100" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-5 w-32 rounded bg-zinc-100" />
              <Skeleton className="h-5 w-40 rounded bg-zinc-100" />
              <Skeleton className="h-5 w-24 rounded bg-zinc-100" />
              <Skeleton className="h-5 w-24 ml-auto rounded bg-zinc-100" />
              <Skeleton className="h-6 w-16 rounded-full bg-zinc-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
