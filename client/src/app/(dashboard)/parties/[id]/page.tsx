"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useParties } from "@/hooks/useParties";
import { ArrowLeft, Loader2, Building2, Mail, Phone, MapPin, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const typeColors: Record<string, string> = {
  CUSTOMER: "bg-blue-50 text-blue-700 border-blue-200",
  SUPPLIER: "bg-purple-50 text-purple-700 border-purple-200",
  BOTH: "bg-teal-50 text-teal-700 border-teal-200",
};

export default function PartyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { getParty, deleteParty } = useParties();
  const { data: party, isLoading } = getParty(id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-900" />
      </div>
    );
  }

  if (!party) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-sm font-bold text-[#0B0A16]">Party not found</p>
        <Button variant="outline" className="mt-4 rounded-xl border-zinc-200" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      {/* Back */}
      <div>
        <Link href="/parties">
          <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-[#0B0A16] -ml-2 rounded-xl">
            <ArrowLeft className="h-4 w-4 mr-1" /> Parties Directory
          </Button>
        </Link>
      </div>

      {/* Card */}
      <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm p-6 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">{party.name}</h1>
            {party.companyName && (
              <p className="text-sm text-zinc-500 flex items-center gap-1 mt-1">
                <Building2 className="h-4 w-4" /> {party.companyName}
              </p>
            )}
            <p className="text-xs font-mono text-zinc-300 mt-1">{party.partyCode}</p>
          </div>
          <Badge variant="outline" className={`text-xs font-bold rounded-full ${typeColors[party.type]}`}>
            {party.type}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          {party.email && (
            <div className="flex items-center gap-2 text-zinc-600">
              <Mail className="h-4 w-4 text-zinc-400" />
              {party.email}
            </div>
          )}
          {party.phone && (
            <div className="flex items-center gap-2 text-zinc-600">
              <Phone className="h-4 w-4 text-zinc-400" />
              {party.phone}
            </div>
          )}
          {party.address && (
            <div className="flex items-start gap-2 text-zinc-600 col-span-2">
              <MapPin className="h-4 w-4 text-zinc-400 mt-0.5 flex-shrink-0" />
              {party.address}{party.state ? `, ${party.state}` : ""}
            </div>
          )}
          {party.gstNumber && (
            <div className="flex items-center gap-2 text-zinc-600">
              <Receipt className="h-4 w-4 text-zinc-400" />
              <span className="font-mono">{party.gstNumber}</span>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-zinc-100">
          <p className="text-xs text-zinc-400 uppercase font-semibold tracking-wide mb-1">Opening Balance</p>
          <p className="text-2xl font-extrabold text-[#0B0A16]">
            ₹{party.openingBalance.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            variant="outline"
            className="text-red-500 border-red-200 hover:bg-red-50 rounded-xl"
            onClick={async () => {
              await deleteParty(party.id);
              router.push("/parties");
            }}
          >
            Delete Party
          </Button>
        </div>
      </div>
    </div>
  );
}
