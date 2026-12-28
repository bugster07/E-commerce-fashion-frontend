
"use client";

import Link from "next/link";
import { ChevronRight, Plus, ArrowLeft } from "lucide-react";

export default function PageHeader({
  title,
  description,
  breadcrumbs = [],
  backHref,
  backLabel = "Back",
  actionLabel,
  onAction,
  actionHref,
  actionIcon: ActionIcon = Plus,
  children,
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        {backHref && (
          <Link
            href={backHref}
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
          >
            <ArrowLeft size={16} />
            {backLabel}
          </Link>
        )}

        {breadcrumbs.length > 0 && (
          <nav className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
            {breadcrumbs.map((item, index) => (
              <span key={`${item.label}-${index}`} className="inline-flex items-center gap-2">
                {item.href ? (
                  <Link href={item.href} className="hover:text-red-600">
                    {item.label}
                  </Link>
                ) : (
                  <span className={index === breadcrumbs.length - 1 ? "font-semibold text-gray-800" : ""}>
                    {item.label}
                  </span>
                )}

                {index < breadcrumbs.length - 1 && (
                  <ChevronRight size={13} />
                )}
              </span>
            ))}
          </nav>
        )}

        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>

        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {children}

        {actionLabel &&
          (actionHref ? (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <ActionIcon size={17} />
              {actionLabel}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <ActionIcon size={17} />
              {actionLabel}
            </button>
          ))}
      </div>
    </div>
  );
}
