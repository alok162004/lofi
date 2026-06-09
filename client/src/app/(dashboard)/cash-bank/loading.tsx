import { Landmark, TrendingUp, Wallet } from "lucide-react";

export default function CashBankLoading() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <div className="h-8 w-40 bg-zinc-100 rounded-lg" />
          <div className="h-4 w-64 bg-zinc-100 rounded" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-24 bg-zinc-100 rounded-lg" />
          <div className="h-9 w-32 bg-zinc-100 rounded-lg" />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[TrendingUp, Landmark, Wallet].map((Icon, i) => (
          <div key={i} className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-zinc-100" />
            <div className="space-y-2">
              <div className="h-3 w-24 bg-zinc-100 rounded" />
              <div className="h-5 w-28 bg-zinc-100 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-3 gap-6">
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white border border-zinc-100 rounded-xl p-5 space-y-3">
              <div className="flex gap-3 items-center">
                <div className="h-10 w-10 rounded-xl bg-zinc-100" />
                <div className="space-y-1.5">
                  <div className="h-3 w-28 bg-zinc-100 rounded" />
                  <div className="h-2 w-16 bg-zinc-100 rounded" />
                </div>
              </div>
              <div className="h-5 w-24 bg-zinc-100 rounded" />
            </div>
          ))}
        </div>
        <div className="col-span-2 bg-white border border-zinc-100 rounded-xl p-6 space-y-4">
          <div className="h-4 w-40 bg-zinc-100 rounded" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="h-8 w-8 rounded-lg bg-zinc-100" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-40 bg-zinc-100 rounded" />
                <div className="h-2 w-24 bg-zinc-100 rounded" />
              </div>
              <div className="h-4 w-20 bg-zinc-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
