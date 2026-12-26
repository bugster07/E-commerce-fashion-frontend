
import { ArrowUpRight } from "lucide-react";

export default function StatsCard({
  title,
  value,
  change,
  icon: Icon,
  description,
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow">

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
          <Icon size={20} className="text-red-600" />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-gray-900 mt-4">
        {value}
      </h3>

      <div className="flex items-center gap-1 mt-2">
        <span className="text-xs font-semibold text-green-600 flex items-center">
          <ArrowUpRight size={14} />
          {change}
        </span>

        <span className="text-xs text-gray-400">
          {description}
        </span>
      </div>

    </div>
  );
}
