
"use client";

import { Inbox, Search, Plus } from "lucide-react";

export default function EmptyState({
  title = "No data found",
  description = "There are no records to display right now.",
  icon: Icon = Inbox,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-5 py-12 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
        <Icon size={30} strokeWidth={1.7} />
      </div>

      <h3 className="mt-5 text-base font-bold text-gray-900">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
        {description}
      </p>

      {(actionLabel || secondaryActionLabel) && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {actionLabel && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <Plus size={16} />
              {actionLabel}
            </button>
          )}

          {secondaryActionLabel && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <Search size={16} />
              {secondaryActionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
