
"use client";

const statusStyles = {
  active: "bg-green-50 text-green-700 ring-green-100",
  approved: "bg-green-50 text-green-700 ring-green-100",
  verified: "bg-green-50 text-green-700 ring-green-100",
  delivered: "bg-green-50 text-green-700 ring-green-100",
  completed: "bg-green-50 text-green-700 ring-green-100",
  paid: "bg-green-50 text-green-700 ring-green-100",
  inactive: "bg-gray-100 text-gray-600 ring-gray-200",
  disabled: "bg-gray-100 text-gray-600 ring-gray-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  processing: "bg-blue-50 text-blue-700 ring-blue-100",
  shipped: "bg-indigo-50 text-indigo-700 ring-indigo-100",
  cancelled: "bg-red-50 text-red-700 ring-red-100",
  rejected: "bg-red-50 text-red-700 ring-red-100",
  failed: "bg-red-50 text-red-700 ring-red-100",
  draft: "bg-gray-100 text-gray-600 ring-gray-200",
  low: "bg-amber-50 text-amber-700 ring-amber-100",
  "out of stock": "bg-red-50 text-red-700 ring-red-100",
};

export default function StatusBadge({
  status,
  label,
  className = "",
  dot = false,
}) {
  const value = String(status || "Unknown");
  const normalized = value.toLowerCase().trim();
  const style =
    statusStyles[normalized] || "bg-gray-100 text-gray-600 ring-gray-200";

  const dotColor = style.includes("green")
    ? "bg-green-500"
    : style.includes("amber")
    ? "bg-amber-500"
    : style.includes("blue")
    ? "bg-blue-500"
    : style.includes("red")
    ? "bg-red-500"
    : style.includes("indigo")
    ? "bg-indigo-500"
    : "bg-gray-400";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${style} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
      {label || value}
    </span>
  );
}
