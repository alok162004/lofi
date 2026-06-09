"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Dashboard-scoped error boundary — shown inside the sidebar layout
 * when a dashboard route throws an unhandled error.
 */
export default function DashboardError({ error, reset }: ErrorProps) {
  const router = useRouter();

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("[Dashboard Error]", error);
    }
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6 px-4">
      {/* Icon */}
      <div className="w-16 h-16 rounded-xl bg-red-50 flex items-center justify-center border border-red-100">
        <AlertTriangle className="h-8 w-8 text-red-500" />
      </div>

      {/* Message */}
      <div className="max-w-sm">
        <h2 className="text-xl font-extrabold text-[#0B0A16] mb-2">
          Page error
        </h2>
        <p className="text-zinc-500 text-sm leading-relaxed">
          This section encountered an unexpected error. Your data is safe —
          you can retry or navigate elsewhere.
        </p>

        {error.digest && (
          <p className="mt-2 text-[10px] font-mono text-zinc-400">
            Ref: {error.digest}
          </p>
        )}

        {/* Dev details */}
        {process.env.NODE_ENV === "development" && (
          <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-100 text-left">
            <p className="text-[11px] font-mono text-red-600 break-all">
              {error.message}
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button
          onClick={reset}
          className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="border-zinc-200 text-zinc-600 hover:bg-zinc-50 flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Go Back
        </Button>
      </div>
    </div>
  );
}
