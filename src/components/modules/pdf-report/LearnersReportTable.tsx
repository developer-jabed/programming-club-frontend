"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";

type Learner = {
  id: string;
  name: string;
  phone?: string | null;
  roll?: string | null;
  semester?: number | null;
  shift?: string | null;
  group?: string | null;
};

type Meta = {
  page: number;
  limit: number;
  total: number;
};

type Props = {
  rows: Learner[];
  meta: Meta;
  error?: string;
};

export function LearnersReportTable({ rows, meta, error }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const goPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(page));
    router.push(`${pathname}?${params.toString()}`);
  };

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
              <th className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-300">SL</th>
              <th className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-300">Name</th>
              <th className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-300">Phone</th>
              <th className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-300">Roll</th>
              <th className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-300">Semester</th>
              <th className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-300">Shift</th>
              <th className="px-4 py-3.5 font-medium text-slate-600 dark:text-slate-300">Group</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const serial = (meta.page - 1) * meta.limit + idx + 1;
              return (
                <tr
                  key={row.id}
                  className="border-t border-slate-100 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3 tabular-nums text-slate-500">{serial}</td>
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                    {row.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.phone || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.roll || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.semester ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.shift || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {row.group || "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && (
        <div className="px-6 py-14 text-center text-sm text-slate-500">
          No learners found with the selected filters.
        </div>
      )}

      {/* Pagination */}
      {meta.total > meta.limit && (
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 dark:border-slate-800">
          <p className="text-xs text-slate-500">
            Showing {(meta.page - 1) * meta.limit + 1}–
            {Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
          </p>
          <div className="flex gap-2">
            <button
              disabled={meta.page <= 1}
              onClick={() => goPage(meta.page - 1)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-slate-700"
            >
              Previous
            </button>
            <button
              disabled={meta.page * meta.limit >= meta.total}
              onClick={() => goPage(meta.page + 1)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-slate-700"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}