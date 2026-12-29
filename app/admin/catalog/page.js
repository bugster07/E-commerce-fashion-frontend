
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  Layers3,
  Package,
  Tags,
  SlidersHorizontal,
  GitBranch,
  Percent,
  Settings2,
  Boxes,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import { apiRequest } from "@/lib/api";

const catalogModules = [
  {
    title: "Categories",
    description: "Organize products into parent categories and subcategories.",
    href: "/admin/catalog/categories",
    endpoint: "catalog/categories/?page=1&page_size=1",
    icon: Layers3,
    color: "rose",
  },
  {
    title: "Products",
    description: "Manage marketplace products and their information.",
    href: "/admin/catalog/products",
    endpoint: "catalog/products/?page=1&page_size=1",
    icon: Package,
    color: "blue",
  },
  {
    title: "Brands",
    description: "Manage brands and their product associations.",
    href: "/admin/catalog/brands/?page=1&page_size=1",
    endpoint: "catalog/brands/?page=1&page_size=1",
    icon: Tags,
    color: "violet",
  },
  {
    title: "Attributes",
    description: "Define reusable properties for different product types.",
    href: "/admin/catalog/attributes",
    endpoint: "catalog/attributes/?page=1&page_size=1",
    icon: SlidersHorizontal,
    color: "amber",
  },
  {
    title: "Attribute Options",
    description: "Configure selectable values for product attributes.",
    href: "/admin/catalog/attribute-options",
    endpoint: "catalog/attribute-options/?page=1&page_size=1",
    icon: Settings2,
    color: "cyan",
  },
  {
    title: "Category Attributes",
    description: "Assign attributes and filters to product categories.",
    href: "/admin/catalog/category-attributes",
    endpoint: "catalog/category-attributes/?page=1&page_size=1",
    icon: GitBranch,
    color: "emerald",
  },
  {
    title: "Product Variants",
    description: "Manage SKUs, product combinations and variants.",
    href: "/admin/catalog/variants",
    endpoint: "catalog/variants/?page=1&page_size=1",
    icon: Boxes,
    color: "indigo",
  },
  {
    title: "Tax Rates",
    description: "Manage tax percentages and HSN/SAC configurations.",
    href: "/admin/catalog/tax-rates",
    endpoint: "catalog/tax-rates/?page=1&page_size=1",
    icon: Percent,
    color: "orange",
  },
];

const colorStyles = {
  rose: "bg-rose-50 text-rose-600 border-rose-100",
  blue: "bg-blue-50 text-blue-600 border-blue-100",
  violet: "bg-violet-50 text-violet-600 border-violet-100",
  amber: "bg-amber-50 text-amber-600 border-amber-100",
  cyan: "bg-cyan-50 text-cyan-600 border-cyan-100",
  emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
  indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
  orange: "bg-orange-50 text-orange-600 border-orange-100",
};

function getExactCount(response) {
  if (Array.isArray(response)) {
    return response.length;
  }

  if (typeof response?.count === "number") {
    return response.count;
  }

  if (typeof response?.total_count === "number") {
    return response.total_count;
  }

  if (typeof response?.data?.count === "number") {
    return response.data.count;
  }

  if (typeof response?.data?.total_count === "number") {
    return response.data.total_count;
  }

  return null;
}

function formatCount(value) {
  if (value === null || value === undefined) return "—";
  return Number(value).toLocaleString("en-IN");
}

export default function CatalogPage() {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshError, setRefreshError] = useState("");

  const fetchCatalogStats = useCallback(async () => {
    setLoading(true);
    setRefreshError("");

    const results = await Promise.allSettled(
      catalogModules.map((module) =>
        apiRequest(module.endpoint)
      )
    );

    const nextStats = {};

    results.forEach((result, index) => {
      const module = catalogModules[index];

      if (result.status === "fulfilled") {
        nextStats[module.title] = {
          count: getExactCount(result.value),
          connected: true,
          error: "",
        };
      } else {
        nextStats[module.title] = {
          count: null,
          connected: false,
          error:
            result.reason?.message ||
            "Unable to fetch module data.",
          status: result.reason?.status || null,
        };
      }
    });

    setStats(nextStats);
    setLastUpdated(new Date());
    setLoading(false);

    const failed = results.some(
      (result) => result.status === "rejected"
    );

    if (failed) {
      setRefreshError(
        "Some catalog APIs could not be reached. Check their permissions and responses."
      );
    }
  }, []);

  useEffect(() => {
    fetchCatalogStats();
  }, [fetchCatalogStats]);

  const connectedModules = Object.values(stats).filter(
    (item) => item.connected
  ).length;

  const exactCounts = Object.values(stats)
    .filter(
      (item) =>
        item.connected &&
        typeof item.count === "number"
    );

  const totalRecords =
    exactCounts.length > 0
      ? exactCounts.reduce(
          (total, item) => total + item.count,
          0
        )
      : null;

  const unavailableModules = Object.entries(stats)
    .filter(([, item]) => !item.connected);

  return (
    <div className="min-h-screen bg-slate-50/70">
      <div className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">

        {/* Breadcrumb and Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
              <span>Super Admin</span>
              <ChevronRight size={14} />
              <span className="font-semibold text-red-600">
                Catalog
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Catalog Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage your marketplace products, categories,
              brands, attributes, variants and tax configurations
              from one centralized workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchCatalogStats}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-red-200 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Data
          </button>
        </div>

        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-800 via-red-700 to-rose-600 p-6 text-white shadow-lg shadow-red-100 sm:p-8">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">
              <Sparkles size={14} />
              Marketplace Control Center
            </div>

            <h2 className="text-2xl font-bold leading-tight sm:text-3xl">
              Everything your catalogue needs,
              <br className="hidden sm:block" />
              in one place.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-red-50">
              Keep your marketplace organized with centralized
              control over product classification, attributes,
              brands, variants and tax configurations.
            </p>

            <Link
              href="/admin/catalog/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-50"
            >
              Manage Products
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-24 hidden h-80 w-80 rounded-full border-[35px] border-white/10 sm:block" />

          <div className="pointer-events-none absolute -bottom-36 right-40 hidden h-72 w-72 rounded-full border-[35px] border-white/10 sm:block" />

          <div className="pointer-events-none absolute right-14 top-1/2 hidden -translate-y-1/2 lg:block">
            <div className="flex h-40 w-40 items-center justify-center rounded-3xl border border-white/20 bg-white/10 backdrop-blur-sm">
              <LayoutGrid
                size={76}
                strokeWidth={1.2}
                className="text-white"
              />
            </div>
          </div>
        </section>

        {/* Overview */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Catalog Records
              </p>
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <Layers3 size={20} />
              </div>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-slate-900">
              {loading ? "—" : formatCount(totalRecords)}
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Sum of confirmed module counts
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Modules
              </p>
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <LayoutGrid size={20} />
              </div>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-slate-900">
              {catalogModules.length}
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Catalog management sections
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Connected Modules
              </p>
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <CheckCircle2 size={20} />
              </div>
            </div>

            <h3 className="mt-4 text-3xl font-bold text-slate-900">
              {loading
                ? "—"
                : `${connectedModules}/${catalogModules.length}`}
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Successful API responses
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Last Updated
              </p>
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <RefreshCw size={20} />
              </div>
            </div>

            <h3 className="mt-4 text-xl font-bold text-slate-900">
              {lastUpdated
                ? lastUpdated.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "—"}
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Latest dashboard refresh
            </p>
          </div>
        </section>

        {/* API warning */}
        {refreshError && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0 text-amber-600"
            />
            <div>
              <p className="text-sm font-semibold text-amber-900">
                Partial catalog data
              </p>
              <p className="mt-1 text-xs leading-5 text-amber-800">
                {refreshError}
              </p>
            </div>
          </div>
        )}

        {/* Modules */}
        <section>
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Catalog Modules
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose a module to manage its records and settings.
              </p>
            </div>

            <span className="text-xs font-semibold text-slate-400">
              8 Management Sections
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {catalogModules.map((module) => {
              const Icon = module.icon;
              const stat = stats[module.title];

              return (
                <Link
                  key={module.title}
                  href={module.href}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-200 hover:shadow-lg hover:shadow-red-100/40"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`rounded-xl border p-3 ${colorStyles[module.color]}`}
                    >
                      <Icon size={22} />
                    </div>

                    <ArrowUpRight
                      size={19}
                      className="text-slate-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-red-600"
                    />
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2">
                    <h3 className="font-bold text-slate-900 transition group-hover:text-red-600">
                      {module.title}
                    </h3>

                    {loading ? (
                      <span className="h-6 w-10 animate-pulse rounded-lg bg-slate-100" />
                    ) : stat?.connected ? (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                        {formatCount(stat.count)}
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                        Unavailable
                      </span>
                    )}
                  </div>

                  <p className="mt-2 min-h-[60px] text-sm leading-5 text-slate-500">
                    {module.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-bold text-red-600">
                      Manage Section
                    </span>

                    <ChevronRight
                      size={17}
                      className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-red-600"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Unavailable API details */}
        {!loading && unavailableModules.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold text-slate-900">
              Modules requiring attention
            </h3>

            <div className="mt-4 space-y-3">
              {unavailableModules.map(([name, item]) => (
                <div
                  key={name}
                  className="flex flex-col justify-between gap-2 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.error}
                    </p>
                  </div>

                  {item.status && (
                    <span className="text-xs font-bold text-amber-700">
                      HTTP {item.status}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer information */}
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0 text-slate-500"
          />

          <p className="text-xs leading-5 text-slate-500">
            Module counts are taken from API pagination totals where
            available. A dash means the API did not provide a confirmed
            total count. An unavailable module may indicate missing
            permissions, authentication issues or an API error.
          </p>
        </div>

      </div>
    </div>
  );
}
