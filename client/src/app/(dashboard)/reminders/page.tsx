"use client";

import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import {
  Bell,
  MessageCircle,
  Mail,
  Phone,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  IndianRupee,
  Users,
  Send,
  Loader2,
  CalendarClock,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// ─── Types ────────────────────────────────────────────────────────
interface PartyGroup {
  party: {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    companyName: string | null;
  };
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    invoiceDate: string;
    dueDate: string;
    grandTotal: number;
    status: string;
  }>;
  totalDue: number;
  maxDaysOverdue: number;
}

// ─── Helpers ─────────────────────────────────────────────────────
const getUrgencyColor = (days: number) => {
  if (days > 90) return { badge: "bg-red-100 text-red-700 border-red-200", bar: "bg-red-500", text: "text-red-600", ring: "ring-red-200" };
  if (days > 60) return { badge: "bg-orange-100 text-orange-700 border-orange-200", bar: "bg-orange-500", text: "text-orange-600", ring: "ring-orange-200" };
  if (days > 30) return { badge: "bg-amber-100 text-amber-700 border-amber-200", bar: "bg-amber-500", text: "text-amber-600", ring: "ring-amber-200" };
  return { badge: "bg-yellow-100 text-yellow-700 border-yellow-200", bar: "bg-yellow-400", text: "text-yellow-600", ring: "ring-yellow-200" };
};

const buildWhatsAppMessage = (partyName: string, totalDue: number, invoices: PartyGroup["invoices"]) => {
  const invoiceList = invoices
    .map((inv) => `  • ${inv.invoiceNumber} — ₹${inv.grandTotal.toLocaleString("en-IN")} (Due: ${new Date(inv.dueDate).toLocaleDateString("en-IN")})`)
    .join("\n");
  return encodeURIComponent(
    `Dear ${partyName},\n\nThis is a gentle reminder that the following invoice(s) are overdue:\n\n${invoiceList}\n\n*Total Outstanding: ₹${totalDue.toLocaleString("en-IN")}*\n\nKindly arrange payment at your earliest convenience.\n\nThank you.`
  );
};

const buildEmailBody = (partyName: string, totalDue: number, invoices: PartyGroup["invoices"]) => {
  const invoiceList = invoices
    .map((inv) => `- ${inv.invoiceNumber}: ₹${inv.grandTotal.toLocaleString("en-IN")} (Due: ${new Date(inv.dueDate).toLocaleDateString("en-IN")})`)
    .join("\n");
  return encodeURIComponent(
    `Dear ${partyName},\n\nThis is a payment reminder for the following overdue invoices:\n\n${invoiceList}\n\nTotal Outstanding: ₹${totalDue.toLocaleString("en-IN")}\n\nPlease arrange payment at your earliest convenience.\n\nThank you.`
  );
};

// ─── Party Card ───────────────────────────────────────────────────
function PartyReminderCard({ group, onMarkSent }: { group: PartyGroup; onMarkSent: (invoiceId: string, channel: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const urgency = getUrgencyColor(group.maxDaysOverdue);
  const whatsappMsg = buildWhatsAppMessage(group.party.name, group.totalDue, group.invoices);
  const emailSubject = encodeURIComponent(`Payment Reminder — ₹${group.totalDue.toLocaleString("en-IN")} Outstanding`);
  const emailBody = buildEmailBody(group.party.name, group.totalDue, group.invoices);

  return (
    <div className={`bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden ring-1 ${urgency.ring} transition-all duration-200`}>
      {/* Card Header */}
      <div className="p-4 flex items-start gap-4">
        {/* Urgency indicator */}
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${urgency.badge}`}>
          <AlertTriangle className="h-5 w-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-bold text-[#0B0A16] text-sm leading-tight">{group.party.name}</p>
              {group.party.companyName && (
                <p className="text-[11px] text-zinc-400 mt-0.5">{group.party.companyName}</p>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <p className={`text-lg font-black ${urgency.text}`}>₹{group.totalDue.toLocaleString("en-IN")}</p>
              <Badge className={`${urgency.badge} text-[9px] font-bold border mt-0.5`}>
                {group.maxDaysOverdue}d overdue
              </Badge>
            </div>
          </div>

          {/* Contact + Invoice count */}
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {group.party.phone && (
              <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                <Phone className="h-3 w-3" /> {group.party.phone}
              </span>
            )}
            {group.party.email && (
              <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                <Mail className="h-3 w-3" /> {group.party.email}
              </span>
            )}
            <span className="text-[10px] text-zinc-400">{group.invoices.length} invoice{group.invoices.length !== 1 ? "s" : ""}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-4 pb-3 flex items-center gap-2 flex-wrap border-t border-zinc-50 pt-3">
        {/* WhatsApp */}
        {group.party.phone ? (
          <a
            href={`https://wa.me/${group.party.phone.replace(/\D/g, "")}?text=${whatsappMsg}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onMarkSent(group.invoices[0].id, "WHATSAPP")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        ) : (
          <button disabled className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-400 text-xs font-semibold rounded-lg cursor-not-allowed">
            <MessageCircle className="h-3.5 w-3.5" /> No Phone
          </button>
        )}

        {/* Email */}
        {group.party.email ? (
          <a
            href={`mailto:${group.party.email}?subject=${emailSubject}&body=${emailBody}`}
            onClick={() => onMarkSent(group.invoices[0].id, "EMAIL")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold rounded-lg transition-colors"
          >
            <Mail className="h-3.5 w-3.5" />
            Email
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        ) : (
          <button disabled className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-400 text-xs font-semibold rounded-lg cursor-not-allowed">
            <Mail className="h-3.5 w-3.5" /> No Email
          </button>
        )}

        {/* SMS fallback */}
        {group.party.phone && (
          <a
            href={`sms:${group.party.phone}`}
            onClick={() => onMarkSent(group.invoices[0].id, "SMS")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-100 hover:bg-violet-200 text-violet-700 text-xs font-semibold rounded-lg transition-colors"
          >
            <Phone className="h-3.5 w-3.5" /> SMS
          </a>
        )}

        {/* Expand invoices */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="ml-auto flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-700 transition-colors"
        >
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {expanded ? "Hide" : "View"} invoices
        </button>
      </div>

      {/* Expanded invoice list */}
      {expanded && (
        <div className="border-t border-zinc-50 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-zinc-50 text-zinc-500 font-semibold">
                <th className="p-3 text-left">Invoice #</th>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Due Date</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {group.invoices.map((inv) => {
                const daysOverdue = Math.floor((Date.now() - new Date(inv.dueDate).getTime()) / 86_400_000);
                const urg = getUrgencyColor(daysOverdue);
                return (
                  <tr key={inv.id} className="border-t border-zinc-50 hover:bg-zinc-50/60">
                    <td className="p-3 font-mono font-bold text-[#7C3AED]">{inv.invoiceNumber}</td>
                    <td className="p-3 text-zinc-500">{new Date(inv.invoiceDate).toLocaleDateString("en-IN")}</td>
                    <td className="p-3 text-zinc-500">{new Date(inv.dueDate).toLocaleDateString("en-IN")}</td>
                    <td className="p-3 text-center">
                      <Badge className={`${urg.badge} text-[9px] border`}>{daysOverdue}d</Badge>
                    </td>
                    <td className={`p-3 text-right font-bold font-mono ${urg.text}`}>{formatCurrency(inv.grandTotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function RemindersPage() {
  const [filter, setFilter] = useState<"all" | "whatsapp" | "email" | "no-contact">("all");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["reminders-overdue"],
    queryFn: async () => {
      const r = await api.get("/reminders/overdue");
      return r.data.data as {
        totalOverdue: number;
        count: number;
        partyCount: number;
        grouped: PartyGroup[];
      };
    },
  });

  const { data: stats } = useQuery({
    queryKey: ["reminder-stats"],
    queryFn: async () => {
      const r = await api.get("/reminders/stats");
      return r.data.data;
    },
  });

  const markSent = useMutation({
    mutationFn: (vars: { invoiceId: string; channel: string }) =>
      api.post("/reminders/mark-sent", vars),
    onSuccess: (_, vars) => {
      toast.success(`Reminder sent via ${vars.channel}`);
    },
  });

  const handleMarkSent = (invoiceId: string, channel: string) => {
    markSent.mutate({ invoiceId, channel });
  };

  // Filter groups
  const filtered = (data?.grouped ?? []).filter((g) => {
    if (filter === "whatsapp") return !!g.party.phone;
    if (filter === "email") return !!g.party.email;
    if (filter === "no-contact") return !g.party.phone && !g.party.email;
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">Payment Reminders</h1>
          <p className="text-zinc-500 text-sm mt-0.5">
            Overdue receivables — send reminders via WhatsApp or Email in one click.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="rounded-xl border-zinc-200 text-xs font-semibold gap-1.5 hover:bg-zinc-50 w-fit"
          onClick={() => refetch()}
        >
          <Bell className="h-3.5 w-3.5 text-[#7C3AED]" /> Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-red-500" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 font-medium">Total Overdue</p>
            <p className="text-xl font-extrabold text-red-600">{formatCurrency(data?.totalOverdue ?? 0)}</p>
            <p className="text-[10px] text-zinc-400">{data?.count ?? 0} invoice{(data?.count ?? 0) !== 1 ? "s" : ""}</p>
          </div>
        </div>

        <div className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-violet-50 flex items-center justify-center flex-shrink-0">
            <Users className="h-5 w-5 text-[#7C3AED]" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 font-medium">Parties to Remind</p>
            <p className="text-xl font-extrabold text-[#0B0A16]">{data?.partyCount ?? 0}</p>
            <p className="text-[10px] text-zinc-400">Unique customers</p>
          </div>
        </div>

        <div className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
            <CalendarClock className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 font-medium">Due in 7 Days</p>
            <p className="text-xl font-extrabold text-amber-600">{formatCurrency(stats?.dueSoon?.amount ?? 0)}</p>
            <p className="text-[10px] text-zinc-400">{stats?.dueSoon?.count ?? 0} upcoming</p>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-zinc-400 mr-1">Filter:</span>
        {[
          { id: "all", label: "All Parties" },
          { id: "whatsapp", label: "Has WhatsApp" },
          { id: "email", label: "Has Email" },
          { id: "no-contact", label: "No Contact" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id as typeof filter)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filter === f.id
                ? "bg-[#7C3AED] text-white shadow-sm"
                : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Party Cards */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 gap-3 text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin text-[#7C3AED]" />
          <span className="text-sm font-medium">Fetching overdue invoices...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-zinc-400">
          <div className="h-16 w-16 rounded-2xl bg-emerald-50 flex items-center justify-center">
            <CheckCircle2 className="h-8 w-8 text-emerald-400" />
          </div>
          <div className="text-center">
            <p className="font-bold text-base text-zinc-600">
              {filter === "all" ? "No overdue invoices! 🎉" : "No parties match this filter"}
            </p>
            <p className="text-sm text-zinc-400 mt-1">
              {filter === "all"
                ? "All your customers are up to date on payments."
                : "Try a different filter to see more parties."}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((group) => (
            <PartyReminderCard
              key={group.party.id}
              group={group}
              onMarkSent={handleMarkSent}
            />
          ))}
        </div>
      )}

      {/* Info footer */}
      {filtered.length > 0 && (
        <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 flex items-start gap-3">
          <Send className="h-4 w-4 text-violet-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-violet-800">How reminders work</p>
            <p className="text-[11px] text-violet-600 mt-0.5 leading-relaxed">
              Click <strong>WhatsApp</strong> to open a pre-filled message in WhatsApp Web, or <strong>Email</strong> to compose a ready-to-send email. 
              Neb.ai logs each reminder automatically and marks invoices as <em>OVERDUE</em> to keep your records accurate.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
