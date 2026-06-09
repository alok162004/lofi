"use client";

import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type GSTRateVariant = "zero" | "low" | "mid" | "high" | "special";

interface GSTBadgeProps {
  rate: number;
  /** Whether this is an inter-state transaction */
  isInterState?: boolean;
  /** Show full label (CGST+SGST or IGST) */
  showLabel?: boolean;
  className?: string;
}

function getVariant(rate: number): GSTRateVariant {
  if (rate === 0) return "zero";
  if (rate <= 5) return "low";
  if (rate <= 12) return "mid";
  if (rate <= 18) return "high";
  return "special";
}

const VARIANT_STYLES: Record<GSTRateVariant, string> = {
  zero:    "bg-zinc-100 text-zinc-500 border-zinc-200",
  low:     "bg-emerald-50 text-emerald-700 border-emerald-200",
  mid:     "bg-sky-50 text-sky-700 border-sky-200",
  high:    "bg-zinc-100 text-zinc-900 border-zinc-300",
  special: "bg-rose-50 text-rose-700 border-rose-200",
};

/**
 * GSTBadge — compact pill showing GST rate with contextual color coding.
 * Optional tooltip shows CGST/SGST or IGST split.
 */
export default function GSTBadge({
  rate,
  isInterState = false,
  showLabel = false,
  className = "",
}: GSTBadgeProps) {
  const variant = getVariant(rate);
  const styles = VARIANT_STYLES[variant];

  const badge = (
    <Badge
      variant="outline"
      className={`text-[10px] font-bold px-2 py-0 shadow-none ${styles} ${className} rounded-full`}
    >
      {rate}% GST
    </Badge>
  );

  if (!showLabel || rate === 0) return badge;

  const half = rate / 2;
  const tooltipContent = isInterState ? (
    <p>IGST {rate}%</p>
  ) : (
    <>
      <p>CGST {half}%</p>
      <p>SGST {half}%</p>
    </>
  );

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>{badge}</TooltipTrigger>
        <TooltipContent
          side="top"
          className="bg-[#0B0A16] text-white text-xs border-zinc-850 rounded-lg"
        >
          {tooltipContent}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
