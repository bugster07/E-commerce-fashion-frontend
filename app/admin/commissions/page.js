
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Wallet,
  Store,
  Percent,
  Clock,
  RefreshCw,
  AlertCircle,
  Loader2,
  IndianRupee,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const statusStyles = {
  ACTIVE: "bg-green-50 text-green-700",
  PENDING: "bg-orange-50 text-orange-700",
  SUSPENDED: "bg-red-50 text-red-600",
  HOLD: "bg-amber-50 text-amber-700",
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value || 0);

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
        statusStyles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {(status || "UNKNOWN").replaceAll("_", " ")}
    </span>
  );
}

function MetricCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-bold text-gray-900">
        {value}
      </h2>

      <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

export default function CommissionsPage() {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalCount, setTotalCount] = useState(0);

  const fetchVendors = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(
        "/admin/vendors/?page=1&page_size=100&ordering=-created_at"
      );

      setVendors(response?.results || []);
      setTotalCount(response?.count ?? response?.results?.length ?? 0);
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Unable to load vendor commission rates."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  const filteredVendors = useMemo(() => {
    const term = search.trim().toLowerCase();

    return vendors.filter((vendor) => {
      const matchesSearch =
        !term ||
        vendor.store_name?.toLowerCase().includes(term) ||
        vendor.slug?.toLowerCase().includes(term) ||
        vendor.id?.toLowerCase().includes(term);

      const matchesTab =
        activeTab === "All" || vendor.status === activeTab;

      return matchesSearch && matchesTab;
    });
  }, [vendors, search, activeTab]);

  const counts = useMemo(
    () => ({
      all: vendors.length,
      active: vendors.filter((v) => v.status === "ACTIVE").length,
      pending: vendors.filter((v) => v.status === "PENDING").length,
      suspended: vendors.filter((v) => v.status === "SUSPENDED").length,
    }),
    [vendors]
  );

  const rates = vendors
    .map((vendor) => Number(vendor.commission_rate))
    .filter(Number.isFinite);

  const averageRate = rates.length
    ? rates.reduce((sum, rate) => sum + rate, 0) / rates.length
    : null;

  const stats = [
    {
      title: "Total Vendors",
      value: totalCount,
      icon: Store,
      color: "bg-blue-50 text-blue-600",
      subtitle: "Vendors in the directory",
    },
    {
      title: "Active Vendors",
      value: counts.active,
      icon: Wallet,
      color: "bg-green-50 text-green-600",
      subtitle: "On the currently loaded page",
    },
    {
      title: "Average Commission Rate",
      value: averageRate === null ? "—" : `${averageRate.toFixed(2)}%`,
      icon: Percent,
      color: "bg-red-50 text-red-600",
      subtitle: "Average of loaded vendor rates",
    },
    {
      title: "Pending Vendors",
      value: counts.pending,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
      subtitle: "Awaiting activation",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Commissions Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View configured commission rates across registered vendors.
          </p>
        </div>

        <button
          onClick={fetchVendors}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-start gap-2">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>

          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <MetricCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Commission Information */}
      <div className="rounded-2xl border border-red-100 bg-red-50/50 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-white p-3 text-red-600 shadow-sm">
            <IndianRupee size={22} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900">
              Commission Configuration
            </h3>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              The commission rate shown below is the rate configured
              for each vendor by the backend. Actual commission
              transactions, gross sales, deductions and vendor earnings
              are not available through the confirmed commission API.
            </p>
          </div>
        </div>
      </div>

      {/* Vendor Rates Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Vendor Commission Rates
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Commission rates associated with registered vendors.
          </p>

          {/* Search */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendor or vendor ID..."
                className="w-full text-sm text-gray-700 outline-none"
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-gray-100">
            {["All", "ACTIVE", "PENDING", "SUSPENDED"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition ${
                  activeTab === tab
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab === "All"
                  ? "All"
                  : tab.charAt(0) + tab.slice(1).toLowerCase()}

                <span className="ml-2 text-xs text-gray-400">
                  {tab === "All"
                    ? counts.all
                    : tab === "ACTIVE"
                      ? counts.active
                      : tab === "PENDING"
                        ? counts.pending
                        : counts.suspended}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500">
                <th className="px-6 py-4 font-medium">Vendor</th>
                <th className="px-6 py-4 font-medium">Vendor ID</th>
                <th className="px-6 py-4 font-medium">Commission Rate</th>
                <th className="px-6 py-4 font-medium">Vendor Status</th>
                <th className="px-6 py-4 font-medium">Registered On</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center">
                    <Loader2
                      size={25}
                      className="mx-auto animate-spin text-red-600"
                    />
                    <p className="mt-3 text-sm text-gray-400">
                      Loading vendor rates...
                    </p>
                  </td>
                </tr>
              ) : filteredVendors.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No vendors found.
                  </td>
                </tr>
              ) : (
                filteredVendors.map((vendor) => (
                  <tr
                    key={vendor.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-gray-800">
                        {vendor.store_name || "Unnamed Store"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {vendor.slug || "—"}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-xs text-gray-500">
                      {vendor.id}
                    </td>

                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-600">
                        {vendor.commission_rate != null
                          ? `${vendor.commission_rate}%`
                          : "—"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={vendor.status} />
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {vendor.created_at
                        ? new Date(vendor.created_at).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredVendors.length} loaded records of {totalCount} vendors
          </p>

          <p className="text-xs text-gray-400">
            Rates are read-only
          </p>
        </div>
      </div>
    </div>
  );
}
