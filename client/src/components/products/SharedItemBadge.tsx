"use client";

import { Share2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { motion } from "framer-motion";

interface SharedItemBadgeProps {
  /** Names of other products this item is also linked to */
  sharedWithProducts?: string[];
  /** Optional compact mode (icon-only) */
  compact?: boolean;
}

/**
 * SharedItemBadge — shown on Item cards/rows to indicate an item
 * appears in more than one product. Shows a tooltip listing all
 * other products that share this item.
 */
export default function SharedItemBadge({
  sharedWithProducts = [],
  compact = false,
}: SharedItemBadgeProps) {
  const badge = (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className={`
        inline-flex items-center gap-1 rounded-full font-semibold
        bg-zinc-100 text-zinc-800 border border-zinc-200
        ${compact ? "px-1.5 py-0.5 text-[9px]" : "px-2.5 py-1 text-[10px]"}
      `}
    >
      <Share2 className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} />
      {!compact && "Shared"}
    </motion.span>
  );

  if (sharedWithProducts.length === 0) return badge;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>{badge}</TooltipTrigger>
        <TooltipContent
          side="top"
          className="bg-[#0B0A16] text-white text-xs border-zinc-800 max-w-[200px] rounded-lg"
        >
          <p className="font-semibold mb-1 text-zinc-400">Shared across:</p>
          <ul className="space-y-0.5">
            {sharedWithProducts.map((name, i) => (
              <li key={i} className="text-zinc-300 truncate">
                • {name}
              </li>
            ))}
          </ul>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
