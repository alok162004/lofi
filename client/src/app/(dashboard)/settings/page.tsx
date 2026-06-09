"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import {
  Building2,
  Save,
  Loader2,
  MapPin,
  Phone,
  FileText,
  Globe,
  Hash,
  Mail,
  MessageCircle,
  Smartphone,
  Sparkles,
  Clock,
  ShieldCheck,
  Bell,
  Settings2,
  Tag,
  Users,
  Trash2,
  ChevronDown,
  Receipt,
  LayoutTemplate,
  ToggleLeft,
  ToggleRight,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

// ─── Types ───────────────────────────────────────────────────────
interface Business {
  id: string; name: string; gstNumber?: string | null;
  email: string; phone?: string | null; address?: string | null;
  state?: string | null; pincode?: string | null; logo?: string | null;
}

interface BizSettings {
  invoiceTemplate: string; showBankDetails: boolean; showSignature: boolean;
  showTerms: boolean; termsText: string | null; footerText: string | null;
  dueDays: number; prefixInvoice: string; prefixQuotation: string;
  prefixDelivery: string; prefixSalesOrder: string; prefixPurchaseOrder: string;
  roundOff: boolean; currencySymbol: string;
}

interface TeamMember { id: string; name: string; email: string; role: string; createdAt: string; }

// ─── Tab config ───────────────────────────────────────────────────
const tabs = [
  { id: "profile",      label: "Business Profile",   icon: Building2      },
  { id: "invoice",      label: "Invoice Settings",   icon: LayoutTemplate },
  { id: "prefixes",     label: "Document Prefixes",  icon: Tag            },
  { id: "team",         label: "Team Members",       icon: Users          },
  { id: "integrations", label: "Integrations",       icon: Bell           },
];

// ─── Toggle Component ─────────────────────────────────────────────
function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!on)}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all text-xs font-semibold ${
        on ? "bg-violet-50 border-violet-200 text-violet-700" : "bg-zinc-50 border-zinc-200 text-zinc-500"
      }`}>
      {on ? <ToggleRight className="h-4 w-4 text-violet-600" /> : <ToggleLeft className="h-4 w-4 text-zinc-400" />}
      {label}
    </button>
  );
}

// ─── Role badge colors ────────────────────────────────────────────
const roleColor = (role: string) => {
  const map: Record<string, string> = {
    OWNER: "bg-violet-100 text-violet-700 border-violet-200",
    ADMIN: "bg-blue-100 text-blue-700 border-blue-200",
    STAFF: "bg-emerald-100 text-emerald-700 border-emerald-200",
    VIEWER: "bg-zinc-100 text-zinc-500 border-zinc-200",
  };
  return map[role] || "bg-zinc-100 text-zinc-500";
};

const TEMPLATES = [
  { id: "minimal",      label: "Minimal",      desc: "Clean and simple" },
  { id: "professional", label: "Professional", desc: "Business standard" },
  { id: "branded",      label: "Branded",      desc: "Logo-forward layout" },
];

const integrationFeatures = [
  { icon: <Mail className="h-5 w-5 text-blue-500" />, title: "Email Notifications",
    description: "Send invoices and payment reminders directly to customers via email.",
    keys: ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"], color: "border-blue-100 bg-blue-50/50" },
  { icon: <MessageCircle className="h-5 w-5 text-emerald-500" />, title: "WhatsApp via WaSenderAPI",
    description: "Share invoices and send payment reminders over WhatsApp using WaSenderAPI.",
    keys: ["WASENDER_API_KEY", "WASENDER_PHONE_ID"], color: "border-emerald-100 bg-emerald-50/50" },
  { icon: <Smartphone className="h-5 w-5 text-violet-500" />, title: "SMS Reminders",
    description: "Send automated overdue payment SMS reminders via any HTTP SMS gateway.",
    keys: ["SMS_API_URL", "SMS_API_KEY"], color: "border-violet-100 bg-violet-50/50" },
];

// ─── Page ────────────────────────────────────────────────────────
export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("profile");
  const [roleEditId, setRoleEditId] = useState<string | null>(null);

  // ── Profile data ─────────────────────────────────────────────
  const { data: me, isLoading: meLoading } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await api.get("/auth/me");
      const ub = res.data.data;
      return { name: ub?.name || "", email: ub?.email || "", role: ub?.role || "OWNER", business: ub?.business || null } as
        { name: string; email: string; role: string; business: Business | null };
    },
  });

  const [profileForm, setProfileForm] = useState({ name: "", gstNumber: "", phone: "", address: "", state: "", pincode: "" });
  useEffect(() => {
    if (me?.business) {
      setProfileForm({ name: me.business.name || "", gstNumber: me.business.gstNumber || "",
        phone: me.business.phone || "", address: me.business.address || "",
        state: me.business.state || "", pincode: me.business.pincode || "" });
    }
  }, [me]);

  const profileMutation = useMutation({
    mutationFn: async (d: typeof profileForm) => { const r = await api.put("/auth/business", d); return r.data.data; },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["me"] }); toast.success("Business profile updated!"); },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to update"),
  });

  // ── Business Settings ────────────────────────────────────────
  const { data: bizSettings, isLoading: settingsLoading } = useQuery<BizSettings>({
    queryKey: ["biz-settings"],
    queryFn: async () => { const r = await api.get("/settings"); return r.data.data; },
    enabled: activeTab === "invoice" || activeTab === "prefixes",
  });

  const [settingsForm, setSettingsForm] = useState<Partial<BizSettings>>({});
  useEffect(() => { if (bizSettings) setSettingsForm(bizSettings); }, [bizSettings]);

  const settingsMutation = useMutation({
    mutationFn: async (d: Partial<BizSettings>) => { const r = await api.put("/settings", d); return r.data.data; },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["biz-settings"] }); toast.success("Settings saved!"); },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to save settings"),
  });

  // ── Team Members ────────────────────────────────────────────
  const { data: team = [], isLoading: teamLoading } = useQuery<TeamMember[]>({
    queryKey: ["team-members"],
    queryFn: async () => { const r = await api.get("/settings/team"); return r.data.data; },
    enabled: activeTab === "team",
  });

  const roleMutation = useMutation({
    mutationFn: async ({ memberId, role }: { memberId: string; role: string }) =>
      api.patch(`/settings/team/${memberId}/role`, { role }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["team-members"] }); toast.success("Role updated"); setRoleEditId(null); },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to update role"),
  });

  const removeMutation = useMutation({
    mutationFn: (memberId: string) => api.delete(`/settings/team/${memberId}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["team-members"] }); toast.success("Member removed"); },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to remove member"),
  });

  const sf = (key: keyof BizSettings, value: any) => setSettingsForm(f => ({ ...f, [key]: value }));

  if (meLoading) return (
    <div className="flex items-center justify-center py-32 gap-3">
      <Loader2 className="h-6 w-6 animate-spin text-[#7C3AED]" />
      <span className="text-zinc-500 text-sm">Loading settings...</span>
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">Business Settings</h1>
        <p className="text-zinc-500 text-sm mt-0.5">Manage your business profile, invoice preferences, team, and integrations.</p>
      </div>

      {/* Account Info Banner */}
      <div className="flex items-center gap-4 p-4 bg-zinc-50 border border-zinc-200 rounded-2xl">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#3B82F6] flex items-center justify-center shrink-0">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1">
          <p className="font-bold text-[#0B0A16] text-sm">{me?.name}</p>
          <p className="text-zinc-500 text-xs">{me?.email}</p>
        </div>
        <Badge className={`font-bold text-[10px] rounded-full border ${roleColor(me?.role || "")}`}>{me?.role}</Badge>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 bg-zinc-100/60 rounded-xl p-1 flex-wrap">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
              activeTab === tab.id ? "bg-white text-[#0B0A16] shadow-sm" : "text-zinc-500 hover:text-zinc-700"
            }`}>
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── BUSINESS PROFILE TAB ── */}
      {activeTab === "profile" && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center">
              <Building2 className="h-4 w-4 text-[#7C3AED]" />
            </div>
            <div>
              <h2 className="font-bold text-[#0B0A16] text-sm">Business Profile</h2>
              <p className="text-zinc-400 text-xs">This information appears on all your PDF invoices.</p>
            </div>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (!profileForm.name) { toast.error("Business name is required"); return; } profileMutation.mutate(profileForm); }}
            className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs font-bold text-[#0B0A16] flex items-center gap-1.5"><Building2 className="h-3 w-3 text-zinc-400" /> Business Name *</Label>
                <Input value={profileForm.name} onChange={(e) => setProfileForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Your Business Pvt. Ltd." className="h-10 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED]" required />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0B0A16] flex items-center gap-1.5"><Hash className="h-3 w-3 text-zinc-400" /> GSTIN</Label>
                <Input value={profileForm.gstNumber} onChange={(e) => setProfileForm(f => ({ ...f, gstNumber: e.target.value.toUpperCase() }))}
                  placeholder="22AAAAA0000A1Z5" maxLength={15}
                  className="h-10 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED] font-mono tracking-wide uppercase" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0B0A16] flex items-center gap-1.5"><Phone className="h-3 w-3 text-zinc-400" /> Phone Number</Label>
                <Input value={profileForm.phone} onChange={(e) => setProfileForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98765 43210" className="h-10 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED]" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label className="text-xs font-bold text-[#0B0A16] flex items-center gap-1.5"><MapPin className="h-3 w-3 text-zinc-400" /> Business Address</Label>
                <Input value={profileForm.address} onChange={(e) => setProfileForm(f => ({ ...f, address: e.target.value }))}
                  placeholder="123, MG Road, Bengaluru" className="h-10 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED]" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0B0A16] flex items-center gap-1.5"><Globe className="h-3 w-3 text-zinc-400" /> State</Label>
                <Input value={profileForm.state} onChange={(e) => setProfileForm(f => ({ ...f, state: e.target.value }))}
                  placeholder="Karnataka" className="h-10 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED]" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0B0A16] flex items-center gap-1.5"><FileText className="h-3 w-3 text-zinc-400" /> Pincode</Label>
                <Input value={profileForm.pincode} onChange={(e) => setProfileForm(f => ({ ...f, pincode: e.target.value }))}
                  placeholder="560001" maxLength={6} className="h-10 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED] font-mono" />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={profileMutation.isPending}
                className="rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold h-10 px-6 gap-2">
                {profileMutation.isPending ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Saving...</> : <><Save className="h-3.5 w-3.5" />Save Changes</>}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* ── INVOICE SETTINGS TAB ── */}
      {activeTab === "invoice" && (
        <div className="space-y-5">
          {settingsLoading ? (
            <div className="flex items-center justify-center py-16 gap-3 text-zinc-400">
              <Loader2 className="h-5 w-5 animate-spin text-[#7C3AED]" /><span className="text-sm">Loading...</span>
            </div>
          ) : (
            <>
              {/* Template Picker */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center">
                    <LayoutTemplate className="h-4 w-4 text-[#7C3AED]" />
                  </div>
                  <div>
                    <h2 className="font-bold text-[#0B0A16] text-sm">Invoice Template</h2>
                    <p className="text-zinc-400 text-xs">Choose the look of your printed PDF invoices.</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {TEMPLATES.map((t) => (
                    <button key={t.id} type="button" onClick={() => sf("invoiceTemplate", t.id)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        settingsForm.invoiceTemplate === t.id
                          ? "border-[#7C3AED] bg-violet-50"
                          : "border-zinc-200 hover:border-zinc-300"
                      }`}>
                      <div className={`h-12 rounded-lg mb-3 flex items-center justify-center ${
                        t.id === "minimal" ? "bg-zinc-100" : t.id === "professional" ? "bg-zinc-900" : "bg-gradient-to-br from-[#7C3AED] to-[#3B82F6]"
                      }`}>
                        <Receipt className={`h-5 w-5 ${t.id === "minimal" ? "text-zinc-400" : "text-white"}`} />
                      </div>
                      <p className="font-bold text-[#0B0A16] text-xs">{t.label}</p>
                      <p className="text-zinc-400 text-[10px] mt-0.5">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Invoice Options */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
                <h2 className="font-bold text-[#0B0A16] text-sm mb-5">Invoice Options</h2>
                <div className="space-y-4">
                  {/* Due Days */}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#0B0A16]">Default Due Days</p>
                      <p className="text-xs text-zinc-400">Invoice payment due after this many days</p>
                    </div>
                    <Input type="number" min={0} max={365}
                      value={settingsForm.dueDays ?? 30}
                      onChange={(e) => sf("dueDays", parseInt(e.target.value))}
                      className="h-9 w-24 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED] text-center font-mono font-bold" />
                  </div>

                  {/* Toggles */}
                  {[
                    { key: "showBankDetails" as const, label: "Show Bank Details on Invoice" },
                    { key: "showSignature" as const,   label: "Show Signature Field" },
                    { key: "showTerms" as const,       label: "Show Terms & Conditions" },
                    { key: "roundOff" as const,        label: "Enable Round Off" },
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between py-1">
                      <p className="text-sm font-semibold text-[#0B0A16]">{label}</p>
                      <Toggle on={!!(settingsForm[key])} onChange={(v) => sf(key, v)} label={settingsForm[key] ? "Enabled" : "Disabled"} />
                    </div>
                  ))}

                  {/* Terms Text */}
                  {settingsForm.showTerms && (
                    <div className="space-y-1.5 pt-1">
                      <Label className="text-xs font-bold text-[#0B0A16]">Terms & Conditions Text</Label>
                      <textarea
                        value={settingsForm.termsText || ""}
                        onChange={(e) => sf("termsText", e.target.value)}
                        rows={3}
                        placeholder="e.g. Goods once sold will not be taken back. All disputes subject to local jurisdiction."
                        className="w-full text-xs border border-zinc-200 rounded-xl p-3 resize-none focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]"
                      />
                    </div>
                  )}

                  {/* Footer Text */}
                  <div className="space-y-1.5 pt-1">
                    <Label className="text-xs font-bold text-[#0B0A16]">Invoice Footer Text</Label>
                    <Input value={settingsForm.footerText || ""}
                      onChange={(e) => sf("footerText", e.target.value)}
                      placeholder="e.g. Thank you for your business!"
                      className="h-10 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED]" />
                  </div>
                </div>

                <div className="flex justify-end pt-5">
                  <Button onClick={() => settingsMutation.mutate(settingsForm)} disabled={settingsMutation.isPending}
                    className="rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold h-10 px-6 gap-2">
                    {settingsMutation.isPending ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Saving...</> : <><Save className="h-3.5 w-3.5" />Save Settings</>}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── DOCUMENT PREFIXES TAB ── */}
      {activeTab === "prefixes" && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center">
              <Tag className="h-4 w-4 text-[#7C3AED]" />
            </div>
            <div>
              <h2 className="font-bold text-[#0B0A16] text-sm">Document Number Prefixes</h2>
              <p className="text-zinc-400 text-xs">Set the prefix for auto-generated document numbers.</p>
            </div>
          </div>

          {settingsLoading ? (
            <div className="flex items-center justify-center py-10 gap-3 text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-[#7C3AED]" /><span className="text-sm">Loading...</span>
            </div>
          ) : (
            <div className="space-y-4">
              {[
                { key: "prefixInvoice" as const,      label: "Sales Invoice",    example: "INV-001" },
                { key: "prefixQuotation" as const,    label: "Quotation",        example: "QUO-001" },
                { key: "prefixDelivery" as const,     label: "Delivery Challan", example: "DC-001"  },
                { key: "prefixSalesOrder" as const,   label: "Sales Order",      example: "SO-001"  },
                { key: "prefixPurchaseOrder" as const,label: "Purchase Order",   example: "PO-001"  },
              ].map(({ key, label, example }) => (
                <div key={key} className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[#0B0A16]">{label}</p>
                    <p className="text-[10px] text-zinc-400">e.g. {(settingsForm[key] || example.split("-")[0])}-001</p>
                  </div>
                  <Input
                    value={settingsForm[key] || ""}
                    onChange={(e) => sf(key, e.target.value.toUpperCase())}
                    maxLength={10}
                    className="h-10 w-32 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED] font-mono font-bold text-center uppercase"
                    placeholder={example.split("-")[0]}
                  />
                </div>
              ))}

              <div className="flex justify-end pt-3">
                <Button onClick={() => settingsMutation.mutate(settingsForm)} disabled={settingsMutation.isPending}
                  className="rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold h-10 px-6 gap-2">
                  {settingsMutation.isPending ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Saving...</> : <><Save className="h-3.5 w-3.5" />Save Prefixes</>}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TEAM MEMBERS TAB ── */}
      {activeTab === "team" && (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center">
                <Users className="h-4 w-4 text-[#7C3AED]" />
              </div>
              <div>
                <h2 className="font-bold text-[#0B0A16] text-sm">Team Members</h2>
                <p className="text-zinc-400 text-xs">Manage roles and access for your team.</p>
              </div>
            </div>
            <Badge className="bg-violet-50 text-violet-700 border-violet-100 text-[10px] font-bold border">
              {team.length} member{team.length !== 1 ? "s" : ""}
            </Badge>
          </div>

          {teamLoading ? (
            <div className="flex items-center justify-center py-16 gap-3 text-zinc-400">
              <Loader2 className="h-5 w-5 animate-spin text-[#7C3AED]" /><span className="text-sm">Loading team...</span>
            </div>
          ) : (
            <div className="divide-y divide-zinc-50">
              {team.map((member) => (
                <div key={member.id} className="px-6 py-4 flex items-center gap-4 hover:bg-zinc-50/50 transition-colors">
                  {/* Avatar */}
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#3B82F6] flex items-center justify-center text-white text-xs font-black flex-shrink-0">
                    {member.name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#0B0A16] truncate">{member.name}</p>
                    <p className="text-xs text-zinc-400 truncate">{member.email}</p>
                  </div>

                  {/* Role selector / badge */}
                  {roleEditId === member.id ? (
                    <div className="flex items-center gap-2">
                      <select
                        defaultValue={member.role}
                        onChange={(e) => roleMutation.mutate({ memberId: member.id, role: e.target.value })}
                        className="text-xs border border-zinc-200 rounded-lg px-2 py-1.5 font-semibold focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
                      >
                        {["OWNER", "ADMIN", "STAFF", "VIEWER"].map(r => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                      <button onClick={() => setRoleEditId(null)} className="text-xs text-zinc-400 hover:text-zinc-700 px-2 py-1">✕</button>
                    </div>
                  ) : (
                    <button onClick={() => setRoleEditId(member.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-colors hover:opacity-80 ${roleColor(member.role)}`}>
                      <UserCheck className="h-3 w-3" />
                      {member.role}
                      <ChevronDown className="h-3 w-3 ml-0.5" />
                    </button>
                  )}

                  {/* Remove (only if not self and not last owner) */}
                  {me?.email !== member.email && (
                    <button
                      onClick={() => { if (confirm(`Remove ${member.name} from the team?`)) removeMutation.mutate(member.id); }}
                      className="p-1.5 rounded-lg text-zinc-300 hover:text-red-500 hover:bg-red-50 transition-all"
                      title="Remove member"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="px-6 py-4 bg-violet-50/30 border-t border-violet-100/50">
            <p className="text-[11px] text-violet-600 font-medium">
              💡 To invite new members, share your business registration link. Full invite flow coming soon.
            </p>
          </div>
        </div>
      )}

      {/* ── INTEGRATIONS TAB ── */}
      {activeTab === "integrations" && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Bell className="h-4 w-4 text-zinc-400" />
            <h2 className="font-bold text-[#0B0A16] text-sm">Notification Integrations</h2>
            <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-50 border border-amber-100 rounded-full">
              <Sparkles className="h-3 w-3 text-amber-500" />
              <span className="text-[10px] font-bold text-amber-600">Coming Soon</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {integrationFeatures.map((feature) => (
              <div key={feature.title} className={`rounded-2xl border p-5 space-y-3 ${feature.color} relative overflow-hidden`}>
                <div className="absolute top-3 right-3">
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-white/70 border border-amber-100 rounded-full">
                    <Clock className="h-2.5 w-2.5 text-amber-500" />
                    <span className="text-[9px] font-bold text-amber-600">SOON</span>
                  </div>
                </div>
                <div className="h-9 w-9 rounded-xl bg-white shadow-sm border border-white flex items-center justify-center">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="font-bold text-[#0B0A16] text-sm">{feature.title}</h3>
                  <p className="text-zinc-500 text-xs mt-1 leading-relaxed">{feature.description}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Required env keys:</p>
                  {feature.keys.map((k) => (
                    <code key={k} className="block text-[10px] font-mono text-zinc-600 bg-white/60 border border-zinc-200/50 px-2 py-0.5 rounded">
                      {k}=...
                    </code>
                  ))}
                </div>
                <Button disabled className="w-full rounded-xl h-8 text-xs font-semibold bg-white/50 text-zinc-400 border border-zinc-200/50 cursor-not-allowed">
                  Configure — Coming Soon
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
