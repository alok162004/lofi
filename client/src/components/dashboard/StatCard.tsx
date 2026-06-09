"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string;
  subtext?: string;
  trend?: {
    type: "positive" | "negative";
    value: string;
  };
  icon: LucideIcon;
  className?: string;
}

export default function StatCard({
  title,
  value,
  subtext,
  trend,
  icon: Icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn(
      "overflow-hidden border border-zinc-100 hover:border-[#7C3AED]/30 hover:shadow-md transition-all duration-300 rounded-xl group",
      className
    )}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-zinc-500">{title}</span>
          <div className="h-10 w-10 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover:bg-[#7C3AED]/10 group-hover:text-[#7C3AED] transition-colors duration-300">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-1">
          <span className="text-3xl font-bold tracking-tight text-[#0B0A16]">
            {value}
          </span>
          <div className="flex items-center gap-1.5 min-h-[20px]">
            {trend && (
              <span className={cn(
                "inline-flex items-center text-xs font-semibold px-1.5 py-0.5 rounded-md",
                trend.type === "positive" 
                  ? "text-emerald-700 bg-emerald-50" 
                  : "text-rose-700 bg-rose-50"
              )}>
                {trend.type === "positive" ? (
                  <ArrowUpRight className="h-3 w-3 mr-0.5" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 mr-0.5" />
                )}
                {trend.value}
              </span>
            )}
            {subtext && (
              <span className="text-xs text-zinc-400 font-medium">
                {subtext}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
