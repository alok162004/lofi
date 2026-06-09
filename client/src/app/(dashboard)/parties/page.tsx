"use client";

import React, { useState } from "react";
import { useParties, Party } from "@/hooks/useParties";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Plus,
  Search,
  Users,
  Edit3,
  Trash2,
  Loader2,
  Phone,
  Mail,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const partySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  companyName: z.string().optional(),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  gstNumber: z.string().optional(),
  type: z.enum(["CUSTOMER", "SUPPLIER", "BOTH"]).default("CUSTOMER"),
  address: z.string().optional(),
  state: z.string().optional(),
  openingBalance: z.coerce.number().default(0),
});

type PartyFormValues = z.infer<typeof partySchema>;

const typeColors: Record<string, string> = {
  CUSTOMER: "bg-blue-50 text-blue-700 border-blue-200",
  SUPPLIER: "bg-purple-50 text-purple-700 border-purple-200",
  BOTH: "bg-teal-50 text-teal-700 border-teal-200",
};

export default function PartiesPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"CUSTOMER" | "SUPPLIER" | "BOTH" | undefined>();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);

  const { getParties, createParty, updateParty, deleteParty, isCreating, isUpdating } =
    useParties();
  const { data: parties = [], isLoading } = getParties(typeFilter);

  const filtered = parties.filter(
    (p) =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.companyName?.toLowerCase().includes(search.toLowerCase()) ||
      p.partyCode.toLowerCase().includes(search.toLowerCase())
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PartyFormValues>({
    resolver: zodResolver(partySchema) as any,
    defaultValues: { type: "CUSTOMER", openingBalance: 0 },
  });

  const onSubmit = async (data: PartyFormValues) => {
    try {
      if (selectedParty) {
        await updateParty({ id: selectedParty.id, ...data });
      } else {
        await createParty(data);
      }
      setIsCreateOpen(false);
      setSelectedParty(null);
      reset();
    } catch {
      /* errors handled by hook */
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm text-zinc-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge className="bg-zinc-100 text-zinc-800 border-none font-bold text-[9px] uppercase tracking-wider py-0.5 px-2">
              CRM & Contacts
            </Badge>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">
            Parties Directory
          </h1>
          <p className="text-zinc-500 text-xs md:text-sm max-w-xl">
            Manage customers, suppliers, and business contacts.
          </p>
        </div>

        <Dialog
          open={isCreateOpen}
          onOpenChange={(o) => {
            setIsCreateOpen(o);
            if (!o) {
              setSelectedParty(null);
              reset();
            }
          }}
        >
          <DialogTrigger
            render={
              <Button className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl flex items-center gap-2 h-10 px-5">
                <Plus className="h-4 w-4" />
                Add Party
              </Button>
            }
          />
          <DialogContent className="sm:max-w-lg bg-white border border-zinc-200 rounded-2xl shadow-lg">
            <DialogHeader>
              <DialogTitle className="text-[#0B0A16] font-bold">
                {selectedParty ? "Edit Party" : "Add New Party"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Contact Name *</Label>
                  <Input id="name" placeholder="Ravi Sharma" {...register("name")} className="rounded-xl border-zinc-200" />
                  {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input id="companyName" placeholder="Sharma Enterprises" {...register("companyName")} className="rounded-xl border-zinc-200" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="ravi@example.com" {...register("email")} className="rounded-xl border-zinc-200" />
                  {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" placeholder="+91 98765 43210" {...register("phone")} className="rounded-xl border-zinc-200" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="type">Party Type</Label>
                  <select
                    id="type"
                    {...register("type")}
                    className="w-full h-9 rounded-xl border border-zinc-200 bg-background px-3 py-1 text-sm shadow-sm"
                  >
                    <option value="CUSTOMER">Customer</option>
                    <option value="SUPPLIER">Supplier</option>
                    <option value="BOTH">Both</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gstNumber">GSTIN</Label>
                  <Input id="gstNumber" placeholder="27AABCA1234A1Z5" {...register("gstNumber")} className="rounded-xl border-zinc-200" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="address">Address</Label>
                <Input id="address" placeholder="123, Market Road, Pune" {...register("address")} className="rounded-xl border-zinc-200" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="state">State</Label>
                  <Input id="state" placeholder="Maharashtra" {...register("state")} className="rounded-xl border-zinc-200" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="openingBalance">Opening Balance (₹)</Label>
                  <Input id="openingBalance" type="number" defaultValue={0} {...register("openingBalance")} className="rounded-xl border-zinc-200" />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} className="rounded-xl border-zinc-200">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl px-4"
                >
                  {(isCreating || isUpdating) ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving…
                    </span>
                  ) : selectedParty ? "Update Party" : "Add Party"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Search parties by name, company, or code…"
            className="pl-9 rounded-xl border-zinc-200"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {(["CUSTOMER", "SUPPLIER", "BOTH"] as const).map((t) => (
            <Button
              key={t}
              variant={typeFilter === t ? "default" : "outline"}
              size="sm"
              className={typeFilter === t ? "bg-zinc-900 text-white hover:bg-zinc-800 rounded-xl" : "rounded-xl border-zinc-200"}
              onClick={() => setTypeFilter(typeFilter === t ? undefined : t)}
            >
              {t.charAt(0) + t.slice(1).toLowerCase()}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-zinc-900" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="h-12 w-12 text-zinc-200 mb-3" />
            <p className="text-sm font-bold text-[#0B0A16]">No parties found</p>
            <p className="text-xs text-zinc-400 mt-1">Add your first customer or supplier to get started.</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-100 text-xs text-zinc-500 font-semibold">
              <tr>
                <th className="py-3 px-6">Party</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">GSTIN</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Balance</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((party) => (
                <tr key={party.id} className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                  <td className="py-3 px-6">
                    <div>
                      <Link href={`/parties/${party.id}`} className="font-bold text-zinc-700 hover:text-zinc-500 transition-colors">
                        {party.name}
                      </Link>
                      {party.companyName && (
                        <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                          <Building2 className="h-3 w-3" />{party.companyName}
                        </p>
                      )}
                      <p className="text-[10px] text-zinc-300 font-mono">{party.partyCode}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="space-y-0.5">
                      {party.email && (
                        <p className="text-xs text-zinc-500 flex items-center gap-1">
                          <Mail className="h-3 w-3" />{party.email}
                        </p>
                      )}
                      {party.phone && (
                        <p className="text-xs text-zinc-500 flex items-center gap-1">
                          <Phone className="h-3 w-3" />{party.phone}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs font-mono text-zinc-500">
                    {party.gstNumber || "—"}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant="outline" className={`text-[10px] font-bold ${typeColors[party.type]}`}>
                      {party.type}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-xs font-bold text-[#0B0A16]">
                    ₹{party.openingBalance.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-400 hover:text-[#0B0A16]"
                        onClick={() => {
                          setSelectedParty(party);
                          setIsCreateOpen(true);
                        }}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-400 hover:text-red-500"
                        onClick={() => deleteParty(party.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
