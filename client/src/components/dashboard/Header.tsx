"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { Bell, LogOut, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/products": "Products",
  "/items": "Inventory Items",
  "/parties": "Parties Directory",
  "/invoices": "GST Invoices",
  "/reports": "Analytics & Reports",
};

export default function Header() {
  const pathname = usePathname();
  const { userBusiness, logout } = useAuthStore();

  // Match the current route to a page title
  const title =
    Object.entries(pageTitles).find(([key]) => pathname.startsWith(key))?.[1] ??
    "Neb.ai";

  const initials = userBusiness?.name
    ? userBusiness.name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "U";

  return (
    <header className="h-16 border-b border-zinc-100 bg-white flex items-center justify-between px-8 flex-shrink-0">
      {/* Page title */}
      <div className="flex flex-col">
        <h2 className="text-sm font-bold text-[#0B0A16] tracking-tight">
          {title}
        </h2>
        <p className="text-[11px] text-zinc-400 leading-none">
          {userBusiness?.business.name ?? "Loading workspace…"}
        </p>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-3">
        {/* Notification bell (placeholder) */}
        <Button
          variant="ghost"
          size="icon"
          className="relative text-zinc-400 hover:text-[#0B0A16] rounded-lg"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </Button>

        {/* User avatar dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-zinc-50 transition-colors outline-none"
            aria-label="User menu"
          >
            <Avatar className="h-8 w-8 rounded-full shrink-0 shadow-sm">
              <AvatarImage src={userBusiness?.business?.logo ?? undefined} alt={userBusiness?.name} />
              <AvatarFallback className="bg-gradient-to-br from-[#7C3AED] to-[#3B82F6] text-white text-xs font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-semibold text-[#0B0A16] leading-tight">
                {userBusiness?.name ?? "User"}
              </span>
              <span className="text-[10px] text-zinc-400 leading-tight capitalize">
                {userBusiness?.role?.toLowerCase() ?? "member"}
              </span>
            </div>
            <ChevronDown className="h-3 w-3 text-zinc-400" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <div className="px-3 py-2">
              <p className="text-xs font-semibold text-[#0B0A16] truncate">
                {userBusiness?.email ?? ""}
              </p>
              <p className="text-[10px] text-zinc-400 truncate">
                {userBusiness?.business.name ?? ""}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer"
              onClick={logout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
