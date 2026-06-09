"use client";

import React, { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { Loader2 } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { initialize, isLoading, isAuthenticated } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-zinc-50 flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="text-3xl font-extrabold tracking-wider text-[#0B0A16]">
            Neb<span className="text-[#7C3AED]">.ai</span>
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-500 font-medium">
          <Loader2 className="h-4 w-4 animate-spin text-[#7C3AED]" />
          Connecting secure session...
        </div>
      </div>
    );
  }

  // Fallback if not authenticated, middleware handles redirects
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-50/50">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
