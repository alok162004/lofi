import { Skeleton } from "@/components/ui/skeleton";

export default function ProductsLoading() {
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40 rounded-lg bg-zinc-100" />
          <Skeleton className="h-4 w-56 rounded bg-zinc-100" />
        </div>
        <Skeleton className="h-10 w-36 rounded-lg bg-zinc-100" />
      </div>

      {/* Search bar */}
      <Skeleton className="h-10 w-full max-w-sm rounded-lg bg-zinc-100" />

      {/* Product grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 rounded-lg bg-zinc-100" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded bg-zinc-100" />
                <Skeleton className="h-3 w-20 rounded bg-zinc-100" />
              </div>
            </div>
            <div className="pt-3 border-t border-zinc-50 flex items-center justify-between">
              <Skeleton className="h-4 w-20 rounded bg-zinc-100" />
              <Skeleton className="h-5 w-16 rounded-full bg-zinc-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
