
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function StatsCard({
  title,
  value,
  change,
  icon: Icon,
  trend = "up",
  description,
}) {
  const isPositive = trend === "up";

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
            {value}
          </h3>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
          {Icon && <Icon size={23} strokeWidth={1.8} />}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
            isPositive
              ? "bg-green-50 text-green-600"
              : "bg-red-50 text-red-600"
          }`}
        >
          {isPositive ? (
            <ArrowUpRight size={14} />
          ) : (
            <ArrowDownRight size={14} />
          )}
          {change}
        </span>

        <span className="text-xs text-gray-400">
          {description || "vs. previous period"}
        </span>
      </div>
    </div>
  );
}
