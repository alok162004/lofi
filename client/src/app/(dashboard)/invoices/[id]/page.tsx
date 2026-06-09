"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useInvoices } from "@/hooks/useInvoices";
import InvoicePreview from "@/components/invoices/InvoicePreview";
import { 
  ArrowLeft, 
  Loader2, 
  AlertTriangle, 
  RefreshCw,
  Mail,
  MessageCircle,
  Smartphone,
  X,
  Sparkles,
  Clock
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

// ─── Coming Soon Modal ───────────────────────────────────────────
function ComingSoonModal({ open, onClose, channel }: {
  open: boolean;
  onClose: () => void;
  channel: { name: string; icon: React.ReactNode; description: string; eta: string };
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm bg-white border border-zinc-100 rounded-2xl shadow-xl p-6 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#7C3AED]/20 to-[#0B0A16]/10 flex items-center justify-center border border-[#7C3AED]/20">
            <div className="text-[#7C3AED]">{channel.icon}</div>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Coming Soon</span>
            </div>
            <DialogTitle className="text-lg font-bold text-[#0B0A16]">{channel.name}</DialogTitle>
            <DialogDescription className="text-zinc-500 text-sm mt-2 leading-relaxed">
              {channel.description}
            </DialogDescription>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-100 rounded-xl text-xs font-medium text-amber-700">
            <Clock className="h-3.5 w-3.5" />
            Estimated: {channel.eta}
          </div>
          <Button
            onClick={onClose}
            className="w-full rounded-xl bg-[#0B0A16] hover:bg-[#0B0A16]/90 text-white font-semibold h-10"
          >
            Got it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Channel Configs ─────────────────────────────────────────────
const CHANNELS = {
  email: {
    name: "Email Invoice",
    icon: <Mail className="h-7 w-7" />,
    description: "Send this invoice directly to the customer's email address as a professional PDF attachment. Configure your SMTP credentials in Settings to activate.",
    eta: "Available Soon",
  },
  whatsapp: {
    name: "WhatsApp Share",
    icon: <MessageCircle className="h-7 w-7" />,
    description: "Send the invoice to the customer's WhatsApp number via WaSenderAPI. The message includes invoice details and a PDF download link.",
    eta: "Available Soon",
  },
  sms: {
    name: "SMS Reminder",
    icon: <Smartphone className="h-7 w-7" />,
    description: "Send an automated SMS payment reminder to the customer's mobile number with the invoice amount and due date.",
    eta: "Available Soon",
  },
};

// ─── Page ────────────────────────────────────────────────────────
export default function InvoiceDetailPage() {
  const params = useParams();
  const invoiceId = params?.id as string;

  const { getInvoice, updateStatus, isUpdatingStatus } = useInvoices();
  const { data: invoice, isLoading, error } = getInvoice(invoiceId);

  const [comingSoonChannel, setComingSoonChannel] = useState<keyof typeof CHANNELS | null>(null);

  const handleStatusChange = async (newStatus: any) => {
    if (!invoiceId) return;
    try {
      await updateStatus({ id: invoiceId, status: newStatus });
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#7C3AED]" />
        <span className="text-zinc-500 text-xs font-medium">Retrieving invoice ledger records...</span>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto">
        <AlertTriangle className="h-10 w-10 text-amber-500 mb-3 animate-bounce" />
        <h3 className="text-lg font-bold text-[#0B0A16]">Invoice not found</h3>
        <p className="text-zinc-500 text-xs mt-1">
          The requested invoice record could not be found or loaded.
        </p>
        <Link href="/invoices" className="mt-4">
          <Button className="bg-[#0B0A16] text-white hover:bg-[#0B0A16]/90 text-xs font-semibold rounded-xl">
            Return to list
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Control Navigation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white border border-zinc-100 rounded-2xl shadow-sm">
        
        {/* Back Link + Title */}
        <div className="flex items-center gap-3">
          <Link href="/invoices">
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl border border-zinc-100 hover:bg-zinc-50 text-zinc-600 shadow-sm shrink-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono tracking-widest text-[#7C3AED] uppercase font-black bg-zinc-50 px-2 py-0.5 rounded border border-zinc-100">
                {invoice.invoiceNumber}
              </span>
              <span className="text-[10px] text-zinc-400 font-mono">Invoice Ledger</span>
            </div>
            <h2 className="text-sm font-bold text-[#0B0A16] mt-0.5">
              Review and Update Invoice Status
            </h2>
          </div>
        </div>

        {/* Actions Row */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Share Buttons — Coming Soon */}
          <div className="flex items-center gap-1.5 border border-zinc-100 rounded-xl p-1 bg-zinc-50/50">
            <span className="text-[10px] text-zinc-400 font-semibold pl-2 pr-1">Share via:</span>
            
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setComingSoonChannel("email")}
              className="h-7 w-7 rounded-lg hover:bg-white border border-transparent hover:border-zinc-200 text-zinc-400 hover:text-zinc-600 relative group"
              title="Email Invoice"
            >
              <Mail className="h-3.5 w-3.5" />
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-amber-400 rounded-full border border-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[6px] text-white font-black">!</span>
              </span>
            </Button>

            <Button
              size="icon"
              variant="ghost"
              onClick={() => setComingSoonChannel("whatsapp")}
              className="h-7 w-7 rounded-lg hover:bg-white border border-transparent hover:border-zinc-200 text-zinc-400 hover:text-emerald-600 relative group"
              title="WhatsApp Share"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-amber-400 rounded-full border border-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[6px] text-white font-black">!</span>
              </span>
            </Button>

            <Button
              size="icon"
              variant="ghost"
              onClick={() => setComingSoonChannel("sms")}
              className="h-7 w-7 rounded-lg hover:bg-white border border-transparent hover:border-zinc-200 text-zinc-400 hover:text-blue-600 relative group"
              title="SMS Reminder"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-amber-400 rounded-full border border-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-[6px] text-white font-black">!</span>
              </span>
            </Button>
          </div>

          {/* Status Selector */}
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500">
            {isUpdatingStatus ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7C3AED]" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5 text-zinc-400" />
            )}
            Status:
          </div>

          <Select
            value={invoice.status}
            onValueChange={handleStatusChange}
            disabled={isUpdatingStatus}
          >
            <SelectTrigger className="w-40 border-zinc-200 focus:ring-[#7C3AED] rounded-xl h-9 text-xs font-bold text-zinc-700 bg-zinc-50/50">
              <SelectValue placeholder="Status..." />
            </SelectTrigger>
            <SelectContent className="bg-white border-zinc-100 rounded-xl shadow-lg">
              <SelectItem value="DRAFT" className="text-xs cursor-pointer font-medium">Draft</SelectItem>
              <SelectItem value="SENT" className="text-xs cursor-pointer font-medium">Sent</SelectItem>
              <SelectItem value="PAID" className="text-xs cursor-pointer font-medium text-emerald-600">Paid</SelectItem>
              <SelectItem value="PARTIALLY_PAID" className="text-xs cursor-pointer font-medium text-blue-600">Partially Paid</SelectItem>
              <SelectItem value="OVERDUE" className="text-xs cursor-pointer font-medium text-red-600">Overdue</SelectItem>
              <SelectItem value="CANCELLED" className="text-xs cursor-pointer font-medium text-zinc-400">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Print Preview Component Frame */}
      <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden min-h-[80vh]">
        <InvoicePreview
          invoice={invoice as any}
          showCloseButton={false}
        />
      </div>

      {/* Coming Soon Modals */}
      {comingSoonChannel && (
        <ComingSoonModal
          open={!!comingSoonChannel}
          onClose={() => setComingSoonChannel(null)}
          channel={CHANNELS[comingSoonChannel]}
        />
      )}
    </div>
  );
}
