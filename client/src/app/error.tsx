"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Global Next.js error boundary — rendered when an unhandled error
 * is thrown during rendering of any route segment.
 */
export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.error("[Global Error]", error);
    }
  }, [error]);

  return (
    <html>
      <body className="min-h-screen bg-[#0B0A16] flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-6">
          {/* Icon */}
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-2xl bg-red-500/10 flex items-center justify-center border border-red-500/20">
              <AlertTriangle className="h-10 w-10 text-red-400" />
            </div>
          </div>

          {/* Text */}
          <div>
            <h1 className="text-2xl font-extrabold text-white mb-2">
              Something went wrong
            </h1>
            <p className="text-zinc-400 text-sm leading-relaxed">
              An unexpected error occurred. Our team has been notified.
              You can try refreshing the page or returning to the dashboard.
            </p>

            {/* Digest (for support reference) */}
            {error.digest && (
              <p className="mt-3 text-[11px] font-mono text-zinc-600">
                Error ID: {error.digest}
              </p>
            )}

            {/* Dev error message */}
            {process.env.NODE_ENV === "development" && (
              <div className="mt-4 p-3 rounded-lg bg-red-950/30 border border-red-500/20 text-left">
                <p className="text-[11px] font-mono text-red-400 break-all">
                  {error.message}
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-center gap-3">
            <Button
              onClick={reset}
              className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
            <Link href="/dashboard">
              <Button
                variant="outline"
                className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white flex items-center gap-2"
              >
                <Home className="h-4 w-4" />
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
