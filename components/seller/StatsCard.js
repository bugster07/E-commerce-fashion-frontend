
"use client";

import {
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
} from "lucide-react";

export default function StatsCard({
  title,
  value,
  change = null,
  positive = true,
  icon: Icon,
  iconColor = "bg-red-50 text-red-600",
  description = "Compared to previous period",
  loading = false,
  unavailable = false,
  format = "number",
}) {
  const TrendIcon = positive ? TrendingUp : TrendingDown;

  const formatValue = () => {
    if (loading) return "—";
    if (unavailable || value === null || value === undefined) return "—";

    if (format === "currency") {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(Number(value) || 0);
    }

    if (format === "percentage") {
      return `${Number(value).toFixed(1)}%`;
    }

    return new Intl.NumberFormat("en-IN").format(Number(value) || 0);
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">

      {/* Top Section */}
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${iconColor}`}>
          {Icon && <Icon size={21} strokeWidth={2} />}
        </div>

        <MoreHorizontal
          size={20}
          className="text-gray-300"
          aria-hidden="true"
        />
      </div>

      {/* Value Section */}
      <div className="mt-5">
        <p className="text-xs font-medium text-gray-500">
          {title}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h3 className="text-2xl font-extrabold tracking-tight text-gray-900">
            {formatValue()}
          </h3>

          {!loading &&
            !unavailable &&
            change !== null &&
            change !== undefined && (
              <span
                className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${
                  positive
                    ? "bg-green-50 text-green-600"
                    : "bg-red-50 text-red-600"
                }`}
              >
                <TrendIcon size={12} />
                {change}
              </span>
            )}
        </div>

        <p className="mt-2 text-[10px] text-gray-400">
          {loading
            ? "Loading information..."
            : unavailable
              ? "Data currently unavailable"
              : description}
        </p>
      </div>
    </div>
  );
}
