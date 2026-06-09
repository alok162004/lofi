"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Package, 
  Boxes, 
  Users, 
  FileText, 
  BarChart3,
  Receipt,
  Settings,
  ChevronRight,
  ChevronLeft,
  LogOut,
  Landmark,
  BellRing,
  ArrowUpDown,
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

interface SidebarProps {
  className?: string;
}

const menuSections = [
  {
    title: "Overview",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "Operations",
    items: [
      { name: "Products", href: "/products", icon: Package },
      { name: "Inventory Items", href: "/items", icon: Boxes },
      { name: "Parties Directory", href: "/parties", icon: Users },
      { name: "Import / Export", href: "/import-export", icon: ArrowUpDown },
    ],
  },
  {
    title: "Finance & Analytics",
    items: [
      { name: "GST Invoices", href: "/invoices", icon: FileText },
      { name: "Quick Billing (POS)", href: "/pos", icon: Zap },
      { name: "Cash & Bank", href: "/cash-bank", icon: Landmark },
      { name: "Expenses", href: "/expenses", icon: Receipt },
      { name: "Reminders", href: "/reminders", icon: BellRing },
      { name: "Analytics & Reports", href: "/reports", icon: BarChart3 },
    ],
  },
];

export default function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const { userBusiness, logout } = useAuthStore();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  React.useEffect(() => {
    const saved = localStorage.getItem("sidebar-collapsed");
    if (saved === "true") {
      setIsCollapsed(true);
    }
  }, []);

  const toggleCollapse = () => {
    const nextValue = !isCollapsed;
    setIsCollapsed(nextValue);
    localStorage.setItem("sidebar-collapsed", String(nextValue));
  };

  const initials = userBusiness?.name
    ? userBusiness.name
        .split(" ")
        .slice(0, 2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "U";

  return (
    <aside className={cn(
      "h-screen bg-gradient-to-b from-[#0B0A16] via-[#07070B] to-[#030305] text-white flex flex-col justify-between border-r border-white/[0.06] transition-all duration-300 ease-in-out flex-shrink-0 select-none",
      isCollapsed ? "w-20" : "w-64",
      className
    )}>
      <div className="flex flex-col flex-1 py-6 overflow-y-auto overflow-x-hidden">
        {/* Logo Section */}
        <div className={cn(
          "flex flex-col gap-4 px-6 mb-6",
          isCollapsed && "px-2 items-center"
        )}>
          <div className={cn(
            "flex items-center w-full",
            isCollapsed ? "justify-center" : "justify-between"
          )}>
            {!isCollapsed ? (
              <Link href="/dashboard" className="flex items-center">
                <Image
                  src="/tablogo.png"
                  alt="Neb.ai"
                  width={140}
                  height={50}
                  style={{ height: "auto" }}
                  className="object-contain"
                  priority
                />
              </Link>
            ) : (
              <Link href="/dashboard" className="flex items-center">
                <Image
                  src="/tablogo.png"
                  alt="Neb.ai"
                  width={36}
                  height={36}
                  style={{ height: "auto" }}
                  className="object-contain rounded-lg hover:scale-105 transition-transform duration-200"
                  priority
                />
              </Link>
            )}
            
            {!isCollapsed && (
              <button
                onClick={toggleCollapse}
                className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all duration-200 cursor-pointer"
                title="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
          </div>
          
          {isCollapsed && (
            <button
              onClick={toggleCollapse}
              className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-white hover:bg-white/10 transition-all duration-200 cursor-pointer"
              title="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-6 px-4">
          {menuSections.map((section, idx) => (
            <div key={section.title} className="space-y-1">
              {/* Section Header */}
              {!isCollapsed ? (
                <div className="px-3 mb-2 text-[10px] font-bold text-white/30 uppercase tracking-widest">
                  {section.title}
                </div>
              ) : (
                idx > 0 && <div className="h-px bg-white/5 my-3 mx-2" />
              )}

              {/* Section Links */}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <div key={item.name} className="relative group/tooltip">
                      <Link
                        href={item.href}
                        className={cn(
                          "group flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 relative",
                          isActive
                            ? "bg-gradient-to-r from-white/[0.07] to-transparent text-white font-semibold"
                            : "text-white/60 hover:text-white hover:bg-white/[0.03]",
                          isCollapsed ? "justify-center" : "px-3"
                        )}
                      >
                        {/* Active Indicator Pin */}
                        {isActive && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-3/5 rounded-r bg-[#7C3AED] shadow-[0_0_8px_rgba(124,58,237,0.8)]" />
                        )}

                        <div className="flex items-center gap-3">
                          <item.icon
                            className={cn(
                              "h-[18px] w-[18px] transition-colors duration-200",
                              isActive
                                ? "text-[#7C3AED] filter drop-shadow-[0_0_4px_rgba(124,58,237,0.4)]"
                                : "text-white/40 group-hover:text-white/70"
                            )}
                          />
                          {!isCollapsed && <span className="transition-all duration-200">{item.name}</span>}
                        </div>

                        {!isCollapsed && isActive && (
                          <ChevronRight className="h-3.5 w-3.5 text-[#7C3AED]/80" />
                        )}
                      </Link>

                      {/* Collapsed Tooltip */}
                      {isCollapsed && (
                        <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 bg-zinc-950 border border-white/10 text-white text-xs font-medium rounded-md opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-all duration-200 scale-95 group-hover/tooltip:scale-100 whitespace-nowrap z-50 shadow-2xl">
                          {item.name}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Container */}
      <div className={cn(
        "p-4 border-t border-white/[0.06] space-y-4", 
        isCollapsed && "p-2 items-center flex flex-col"
      )}>
        {/* Settings */}
        <div className="relative group/tooltip w-full">
          <Link
            href="/settings"
            className={cn(
              "group flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 relative",
              pathname.startsWith("/settings")
                ? "bg-gradient-to-r from-white/[0.07] to-transparent text-white font-semibold"
                : "text-white/60 hover:text-white hover:bg-white/[0.03]",
              isCollapsed ? "justify-center" : "px-3"
            )}
          >
            {/* Active Indicator Pin */}
            {pathname.startsWith("/settings") && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-3/5 rounded-r bg-[#7C3AED] shadow-[0_0_8px_rgba(124,58,237,0.8)]" />
            )}

            <Settings
              className={cn(
                "h-[18px] w-[18px] transition-colors duration-200",
                pathname.startsWith("/settings")
                  ? "text-[#7C3AED] filter drop-shadow-[0_0_4px_rgba(124,58,237,0.4)]"
                  : "text-white/40 group-hover:text-white/70"
              )}
            />
            {!isCollapsed && <span>Settings</span>}
          </Link>

          {/* Settings Collapsed Tooltip */}
          {isCollapsed && (
            <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 bg-zinc-950 border border-white/10 text-white text-xs font-medium rounded-md opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-all duration-200 scale-95 group-hover/tooltip:scale-100 whitespace-nowrap z-50 shadow-2xl">
              Settings
            </div>
          )}
        </div>

        {/* User profile / Business Card */}
        {userBusiness && (
          <div className="w-full">
            {!isCollapsed ? (
              <div className="flex items-center gap-3 p-2.5 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-all duration-300">
                <Avatar className="h-8 w-8 rounded-lg shrink-0 shadow-[0_2px_10px_rgba(124,58,237,0.2)]">
                  <AvatarImage src={userBusiness.business.logo ?? undefined} alt={userBusiness.name} className="rounded-lg" />
                  <AvatarFallback className="rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#3B82F6] text-white text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white truncate leading-snug">
                    {userBusiness.name}
                  </p>
                  <p className="text-[10px] text-white/40 truncate capitalize leading-tight">
                    {userBusiness.role?.toLowerCase()}
                  </p>
                </div>
                <button
                  onClick={logout}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="relative group/tooltip flex justify-center w-full">
                <button
                  onClick={logout}
                  className="h-8 w-8 cursor-pointer"
                  title={`${userBusiness.name} — click to sign out`}
                >
                  <Avatar className="h-8 w-8 rounded-lg shadow-[0_2px_10px_rgba(124,58,237,0.2)] hover:scale-105 hover:rotate-6 transition-all duration-200">
                    <AvatarImage src={userBusiness.business.logo ?? undefined} alt={userBusiness.name} className="rounded-lg" />
                    <AvatarFallback className="rounded-lg bg-gradient-to-br from-[#7C3AED] to-[#3B82F6] text-white text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                </button>
                {/* Tooltip for profile info and logout action */}
                <div className="absolute left-full bottom-1/2 -translate-y-1/2 ml-3 p-3 bg-zinc-950 border border-white/10 text-white rounded-xl opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-all duration-200 scale-95 group-hover/tooltip:scale-100 z-50 shadow-2xl min-w-44 flex flex-col gap-2">
                  <div className="border-b border-white/10 pb-1.5">
                    <p className="text-xs font-bold truncate">{userBusiness.name}</p>
                    <p className="text-[10px] text-white/40 capitalize truncate">{userBusiness.role?.toLowerCase()}</p>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-2 text-[11px] font-semibold text-red-400 hover:text-red-300 w-full text-left"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer brand info */}
        {!isCollapsed && (
          <div className="flex items-center justify-between text-[10px] text-white/20 px-1 pt-1">
            <span>UniCord Tech</span>
            <span>v1.2.0</span>
          </div>
        )}
      </div>
    </aside>
  );
}
