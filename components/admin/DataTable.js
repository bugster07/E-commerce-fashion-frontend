
"use client";

import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = "No records found.",
  rowKey = "id",
  onRowClick,
  pagination,
  className = "",
}) {
  const getValue = (row, key) => {
    if (typeof key === "function") return key(row);
    if (!key) return "";
    return key.split(".").reduce((value, part) => value?.[part], row);
  };

  return (
    <div className={`overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column, index) => (
                <th
                  key={column.key || column.header || index}
                  className={`px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 ${
                    column.headerClassName || ""
                  }`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="px-5 py-12 text-center text-sm text-gray-500">
                  Loading records...
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="px-5 py-14 text-center">
                  <div className="flex flex-col items-center">
                    <Inbox size={30} className="text-gray-300" />
                    <p className="mt-3 text-sm font-semibold text-gray-700">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr
                  key={row[rowKey] ?? rowIndex}
                  onClick={() => onRowClick?.(row)}
                  className={`transition hover:bg-gray-50 ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {columns.map((column, colIndex) => (
                    <td
                      key={column.key || colIndex}
                      className={`px-5 py-4 text-sm text-gray-700 ${
                        column.cellClassName || ""
                      }`}
                    >
                      {column.render
                        ? column.render(getValue(row, column.key), row, rowIndex)
                        : getValue(row, column.key) ?? "—"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">
            Showing {pagination.from ?? 0} to {pagination.to ?? 0} of{" "}
            {pagination.total ?? 0} records
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || pagination.loading}
              onClick={() => pagination.onPageChange?.(pagination.page - 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="px-2 text-sm font-medium text-gray-700">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={
                pagination.page >= pagination.totalPages || pagination.loading
              }
              onClick={() => pagination.onPageChange?.(pagination.page + 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
