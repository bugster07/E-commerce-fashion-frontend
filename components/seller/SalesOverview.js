
"use client";

import { useMemo, useState } from "react";
import {
  TrendingUp,
  CalendarDays,
  ChevronDown,
  BarChart3,
  RefreshCw,
} from "lucide-react";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function SalesOverview({
  salesData = {},
  growth = null,
  loading = false,
  error = "",
  onRetry,
}) {
  const [period, setPeriod] = useState("Weekly");
  const [activeBar, setActiveBar] = useState(null);

  const data = useMemo(() => {
    const selectedData = salesData?.[period];
    return Array.isArray(selectedData) ? selectedData : [];
  }, [salesData, period]);

  const totalSales = useMemo(
    () =>
      data.reduce(
        (sum, item) => sum + (Number(item.sales) || 0),
        0
      ),
    [data]
  );

  const maxSales = Math.max(
    0,
    ...data.map((item) => Number(item.sales) || 0)
  );

  const hasData = data.length > 0 && maxSales > 0;

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-gray-900">
            Sales Overview
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Track your store revenue and sales performance
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2">
          <CalendarDays size={15} className="text-gray-400" />

          <select
            value={period}
            onChange={(event) => {
              setPeriod(event.target.value);
              setActiveBar(null);
            }}
            className="cursor-pointer bg-transparent text-xs font-semibold text-gray-700 outline-none"
          >
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
            <option value="Yearly">Yearly</option>
          </select>

          <ChevronDown size={13} className="text-gray-400" />
        </div>
      </div>

      {/* Revenue Summary */}
      <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-gray-400">
            Total Revenue
          </p>

          <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900">
            {loading ? "—" : hasData ? formatCurrency(totalSales) : "—"}
          </h3>
        </div>

        {growth !== null && growth !== undefined && (
          <div className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-2 text-xs font-bold text-green-600">
            <TrendingUp size={15} />
            {Number(growth) > 0 ? "+" : ""}
            {growth}%
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="relative mt-8 h-[230px] border-b border-gray-100 px-1">
        {loading ? (
          <div className="flex h-full flex-col items-center justify-center">
            <RefreshCw
              size={24}
              className="animate-spin text-red-500"
            />
            <p className="mt-3 text-xs text-gray-400">
              Loading sales data...
            </p>
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-sm font-semibold text-red-600">
              Unable to load sales data
            </p>
            <p className="mt-1 text-xs text-gray-400">{error}</p>

            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 text-xs font-bold text-red-600 underline"
              >
                Try Again
              </button>
            )}
          </div>
        ) : hasData ? (
          <div className="flex h-full items-end gap-2 sm:gap-4">
            {data.map((item, index) => {
              const sales = Number(item.sales) || 0;
              const height = (sales / maxSales) * 100;
              const isActive = activeBar === index;

              return (
                <div
                  key={`${item.label}-${index}`}
                  className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-3"
                  onMouseEnter={() => setActiveBar(index)}
                  onMouseLeave={() => setActiveBar(null)}
                >
                  {isActive && (
                    <div className="absolute bottom-[calc(100%-20px)] z-10 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-2 text-[10px] font-semibold text-white shadow-lg">
                      {formatCurrency(sales)}
                    </div>
                  )}

                  <div className="flex h-full w-full items-end justify-center">
                    <div
                      className={`w-full max-w-[42px] rounded-t-lg transition-all duration-300 ${
                        isActive ? "bg-red-700" : "bg-red-500"
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  </div>

                  <span className="absolute -bottom-6 whitespace-nowrap text-[9px] font-medium text-gray-400 sm:text-[10px]">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <BarChart3 size={32} className="text-gray-300" />
            <p className="mt-3 text-sm font-semibold text-gray-600">
              No sales data available
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Sales analytics will appear when seller reporting data is available.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          <span className="text-[10px] font-medium text-gray-500">
            Revenue
          </span>
        </div>

        <p className="text-[10px] text-gray-400">
          {period} sales data
        </p>
      </div>
    </section>
  );
}
