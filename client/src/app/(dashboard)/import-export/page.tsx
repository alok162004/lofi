"use client";

import React, { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import {
  Upload,
  Download,
  FileSpreadsheet,
  Package,
  Users,
  Database,
  CheckCircle2,
  AlertTriangle,
  X,
  FileText,
  Loader2,
  ArrowRight,
  HardDrive,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// ─── Download helper ──────────────────────────────────────────────
const downloadFile = async (url: string, filename: string) => {
  try {
    const res = await api.get(url, { responseType: "blob" });
    const href = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(href);
    toast.success(`${filename} downloaded!`);
  } catch {
    toast.error("Download failed. Try again.");
  }
};

// ─── Import Result Banner ─────────────────────────────────────────
function ImportResult({ result }: { result: { created: number; skipped: number; total: number; errors: string[] } | null }) {
  if (!result) return null;
  return (
    <div className={`mt-4 p-4 rounded-xl border ${result.errors.length > 0 ? "bg-amber-50 border-amber-200" : "bg-emerald-50 border-emerald-200"}`}>
      <div className="flex items-center gap-2 mb-2">
        {result.errors.length > 0
          ? <AlertTriangle className="h-4 w-4 text-amber-600" />
          : <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
        <p className="text-xs font-bold text-zinc-700">Import Complete</p>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center mb-3">
        <div className="bg-white rounded-lg p-2">
          <p className="text-lg font-black text-emerald-600">{result.created}</p>
          <p className="text-[10px] text-zinc-500">Created</p>
        </div>
        <div className="bg-white rounded-lg p-2">
          <p className="text-lg font-black text-amber-600">{result.skipped}</p>
          <p className="text-[10px] text-zinc-500">Skipped</p>
        </div>
        <div className="bg-white rounded-lg p-2">
          <p className="text-lg font-black text-[#0B0A16]">{result.total}</p>
          <p className="text-[10px] text-zinc-500">Total Rows</p>
        </div>
      </div>
      {result.errors.length > 0 && (
        <div className="space-y-1 max-h-28 overflow-y-auto">
          {result.errors.map((e, i) => (
            <p key={i} className="text-[10px] text-amber-700 font-mono bg-amber-100 px-2 py-0.5 rounded">{e}</p>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Drop Zone Component ──────────────────────────────────────────
function FileDropZone({
  label, accept, onFile, isLoading,
}: { label: string; accept: string; onFile: (f: File) => void; isLoading: boolean }) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setFileName(file.name);
    onFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
        dragging ? "border-[#7C3AED] bg-violet-50" : "border-zinc-200 hover:border-[#7C3AED]/50 hover:bg-zinc-50/50"
      }`}
    >
      <input ref={inputRef} type="file" accept={accept} className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      {isLoading ? (
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-[#7C3AED]" />
          <p className="text-xs font-semibold text-zinc-500">Importing...</p>
        </div>
      ) : fileName ? (
        <div className="flex flex-col items-center gap-2">
          <FileSpreadsheet className="h-8 w-8 text-emerald-500" />
          <p className="text-xs font-semibold text-emerald-700">{fileName}</p>
          <p className="text-[10px] text-zinc-400">Click to change file</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <Upload className="h-8 w-8 text-zinc-300" />
          <p className="text-xs font-semibold text-zinc-500">{label}</p>
          <p className="text-[10px] text-zinc-400">Drag & drop or click to browse — CSV only</p>
        </div>
      )}
    </div>
  );
}

// ─── Import Section ───────────────────────────────────────────────
function ImportSection({
  title, icon: Icon, templateUrl, templateName, importUrl, color,
  description, columns,
}: {
  title: string; icon: any; templateUrl: string; templateName: string;
  importUrl: string; color: string; description: string; columns: string[];
}) {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);

  const mutation = useMutation({
    mutationFn: async (f: File) => {
      const fd = new FormData();
      fd.append("file", f);
      const r = await api.post(importUrl, fd, { headers: { "Content-Type": "multipart/form-data" } });
      return r.data.data;
    },
    onSuccess: (data) => {
      setResult(data);
      toast.success(`Imported ${data.created} records successfully!`);
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Import failed"),
  });

  return (
    <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-zinc-50">
        <div className="flex items-center gap-3 mb-1">
          <div className={`h-9 w-9 rounded-xl ${color} flex items-center justify-center`}>
            <Icon className="h-4.5 w-4.5 text-white" style={{ height: 18, width: 18 }} />
          </div>
          <div>
            <h3 className="font-bold text-[#0B0A16] text-sm">Import {title}</h3>
            <p className="text-xs text-zinc-400">{description}</p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Step 1: Download template */}
        <div className="flex items-start gap-3 p-3 bg-zinc-50 rounded-xl">
          <span className="h-5 w-5 rounded-full bg-[#7C3AED] text-white text-[10px] font-black flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
          <div className="flex-1">
            <p className="text-xs font-bold text-zinc-700 mb-0.5">Download the CSV template</p>
            <p className="text-[10px] text-zinc-400 mb-2">Required columns: {columns.join(", ")}</p>
            <button onClick={() => downloadFile(templateUrl, templateName)}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] hover:text-[#6D28D9] transition-colors">
              <Download className="h-3.5 w-3.5" /> Download Template
            </button>
          </div>
        </div>

        {/* Step 2: Upload */}
        <div className="flex items-start gap-3">
          <span className="h-5 w-5 rounded-full bg-[#7C3AED] text-white text-[10px] font-black flex items-center justify-center flex-shrink-0 mt-1">2</span>
          <div className="flex-1">
            <p className="text-xs font-bold text-zinc-700 mb-2">Fill & upload your CSV</p>
            <FileDropZone
              label={`Drop ${title} CSV here`}
              accept=".csv,text/csv"
              onFile={setFile}
              isLoading={mutation.isPending}
            />
          </div>
        </div>

        {/* Import button */}
        <Button
          disabled={!file || mutation.isPending}
          onClick={() => file && mutation.mutate(file)}
          className="w-full rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-bold h-10 gap-2 disabled:opacity-50"
        >
          {mutation.isPending
            ? <><Loader2 className="h-4 w-4 animate-spin" />Importing...</>
            : <><Upload className="h-4 w-4" />Start Import</>}
        </Button>

        <ImportResult result={result} />
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────
export default function ImportExportPage() {
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">Data Import & Export</h1>
        <p className="text-zinc-500 text-sm mt-0.5">
          Bulk-import items and parties via CSV, or export your data anytime.
        </p>
      </div>

      {/* Quick Exports row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Export Items", sub: "All inventory items as Excel", icon: Package, color: "text-violet-600", bg: "bg-violet-50",
            url: "/data/export/items", file: `items-${Date.now()}.xlsx` },
          { label: "Export Parties", sub: "All customers & suppliers", icon: Users, color: "text-blue-600", bg: "bg-blue-50",
            url: "/data/export/parties", file: `parties-${Date.now()}.xlsx` },
          { label: "Full Backup", sub: "Complete JSON data backup (Owner only)", icon: HardDrive, color: "text-emerald-600", bg: "bg-emerald-50",
            url: "/data/export/backup", file: `neb-backup-${Date.now()}.json` },
        ].map(({ label, sub, icon: Icon, color, bg, url, file }) => (
          <button key={label} onClick={() => downloadFile(url, file)}
            className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md hover:border-zinc-200 transition-all text-left group">
            <div className={`h-10 w-10 rounded-lg ${bg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-[#0B0A16]">{label}</p>
              <p className="text-[10px] text-zinc-400 mt-0.5">{sub}</p>
            </div>
            <Download className="h-4 w-4 text-zinc-300 group-hover:text-[#7C3AED] transition-colors flex-shrink-0" />
          </button>
        ))}
      </div>

      {/* Import sections */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Upload className="h-4 w-4 text-zinc-400" />
          <h2 className="font-bold text-[#0B0A16] text-sm">Bulk Import</h2>
          <Badge className="bg-violet-50 text-violet-700 border-violet-100 text-[10px] font-bold border ml-1">CSV</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ImportSection
            title="Items"
            icon={Package}
            templateUrl="/data/template/items"
            templateName="items-template.csv"
            importUrl="/data/import/items"
            color="bg-violet-600"
            description="Bulk add products and services to your inventory"
            columns={["name", "sku", "salePrice", "purchasePrice", "gstRate", "unit", "currentStock"]}
          />
          <ImportSection
            title="Parties"
            icon={Users}
            templateUrl="/data/template/parties"
            templateName="parties-template.csv"
            importUrl="/data/import/parties"
            color="bg-blue-600"
            description="Bulk add customers, suppliers, or both"
            columns={["name", "companyName", "email", "phone", "gstNumber", "type"]}
          />
        </div>
      </div>

      {/* Info box */}
      <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 flex items-start gap-3">
        <FileText className="h-4 w-4 text-violet-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-bold text-violet-800">Import Rules</p>
          <ul className="text-[11px] text-violet-600 mt-1 space-y-0.5 leading-relaxed">
            <li><ChevronRight className="h-3 w-3 inline" /> Duplicate records (same name) are <strong>automatically skipped</strong></li>
            <li><ChevronRight className="h-3 w-3 inline" /> Maximum file size is <strong>5 MB</strong> (~10,000 rows)</li>
            <li><ChevronRight className="h-3 w-3 inline" /> Only <strong>CSV</strong> format is supported for imports</li>
            <li><ChevronRight className="h-3 w-3 inline" /> Download the template first — column order matters</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
