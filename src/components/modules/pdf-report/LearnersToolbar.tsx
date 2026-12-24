/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import {
  exportUsersPdf,
  exportUsersExcel,
} from "@/service/user/user.service"; // adjust path

type Props = {
  currentQuery: string;
  showFilters?: boolean;
};

export function LearnersReportToolbar({
  currentQuery,
  showFilters = false,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState<"pdf" | "excel" | null>(null);

  // Current filter values
  const searchTerm = searchParams.get("searchTerm") ?? "";
  const status = searchParams.get("status") ?? "";
  const semester = searchParams.get("semester") ?? "";
  const shift = searchParams.get("shift") ?? "";
  const group = searchParams.get("group") ?? "";

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      params.set("page", "1");
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`);
      });
    },
    [pathname, router, searchParams]
  );

  // ---------- Download helpers ----------
  const downloadBase64 = (base64: string, filename: string, mime: string) => {
    const link = document.createElement("a");
    link.href = `data:${mime};base64,${base64}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = async (type: "pdf" | "excel") => {
    setLoading(type);
    try {
      const res =
        type === "pdf"
          ? await exportUsersPdf(currentQuery)
          : await exportUsersExcel(currentQuery);

      if (res.success && res.data) {
        downloadBase64(res.data, res.filename!, res.mimeType!);
      } else {
        alert(res.message || `Failed to generate ${type.toUpperCase()}`);
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong while downloading");
    } finally {
      setLoading(null);
    }
  };

  // ---------- Only Download Buttons (header version) ----------
  if (!showFilters) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => handleDownload("pdf")}
          disabled={!!loading}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-rose-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
        >
          {loading === "pdf" ? <Spinner /> : <PdfIcon />}
          Download PDF
        </button>

        <button
          onClick={() => handleDownload("excel")}
          disabled={!!loading}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {loading === "excel" ? <Spinner /> : <ExcelIcon />}
          Download Excel
        </button>
      </div>
    );
  }

  // ---------- Full Filters + Buttons ----------
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        {/* Filters */}
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {/* Search */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500">Search</label>
            <input
              type="search"
              placeholder="Name, phone, roll..."
              defaultValue={searchTerm}
              onChange={(e) => {
                clearTimeout((window as any).__reportSearch);
                (window as any).__reportSearch = setTimeout(() => {
                  updateFilter("searchTerm", e.target.value.trim());
                }, 450);
              }}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          {/* Status */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500">Status</label>
            <select
              value={status}
              onChange={(e) => updateFilter("status", e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">All</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="PENDING">Pending</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>

          {/* Semester */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500">Semester</label>
            <select
              value={semester}
              onChange={(e) => updateFilter("semester", e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">All</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          {/* Shift */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500">Shift</label>
            <select
              value={shift}
              onChange={(e) => updateFilter("shift", e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">All</option>
              <option value="DAY">Day</option>
              <option value="MORNING">Morning</option>
            </select>
          </div>

          {/* Group */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-500">Group</label>
            <input
              type="text"
              placeholder="e.g. A, B, C"
              defaultValue={group}
              onBlur={(e) => updateFilter("group", e.target.value.trim())}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>

        {/* Download buttons */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => handleDownload("pdf")}
            disabled={!!loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-rose-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
          >
            {loading === "pdf" ? <Spinner /> : <PdfIcon />}
            PDF
          </button>

          <button
            onClick={() => handleDownload("excel")}
            disabled={!!loading}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading === "excel" ? <Spinner /> : <ExcelIcon />}
            Excel
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Icons ----------
function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

function PdfIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  );
}

function ExcelIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}