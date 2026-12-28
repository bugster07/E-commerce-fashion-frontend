
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Store,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  Check,
  Ban,
  RefreshCw,
  Loader2,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const statusStyles = {
  ACTIVE: "bg-green-50 text-green-700",
  PENDING: "bg-orange-50 text-orange-700",
  SUSPENDED: "bg-red-50 text-red-600",
  HOLD: "bg-amber-50 text-amber-700",
};

const kycStyles = {
  APPROVED: "bg-green-50 text-green-700",
  SUBMITTED: "bg-orange-50 text-orange-700",
  REVIEWING: "bg-blue-50 text-blue-700",
  CHANGES_REQUESTED: "bg-amber-50 text-amber-700",
  REJECTED: "bg-red-50 text-red-600",
  DRAFT: "bg-gray-100 text-gray-600",
  WITHDRAWN: "bg-gray-100 text-gray-600",
};

const tabs = [
  { label: "All Vendors", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Active", value: "ACTIVE" },
  { label: "Suspended", value: "SUSPENDED" },
  { label: "On Hold", value: "HOLD" },
];

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(status) {
  if (!status) return "Unknown";

  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold text-gray-900">
        {value}
      </h2>
    </div>
  );
}

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [activeTab, setActiveTab] = useState("ALL");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [nextPage, setNextPage] = useState(null);
  const [previousPage, setPreviousPage] = useState(null);

  const getErrorMessage = (err) =>
    err?.response?.data?.detail ||
    err?.message ||
    "Something went wrong. Please try again.";

  const fetchVendors = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        page_size: "20",
        ordering: "-created_at",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (activeTab !== "ALL") {
        params.set("status", activeTab);
      }

      const response = await apiRequest(
        `/admin/vendors/?${params.toString()}`
      );

      const results = response?.results || [];

      setVendors(Array.isArray(results) ? results : []);
      setTotalCount(response?.count ?? results.length);
      setNextPage(response?.next ?? null);
      setPreviousPage(response?.previous ?? null);
    } catch (err) {
      setError(getErrorMessage(err));
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, activeTab]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  const counts = useMemo(() => {
    return {
      all: totalCount,
      pending: vendors.filter((v) => v.status === "PENDING").length,
      active: vendors.filter((v) => v.status === "ACTIVE").length,
      suspended: vendors.filter((v) => v.status === "SUSPENDED").length,
    };
  }, [vendors, totalCount]);

  const updateAction = async (vendor, action) => {
    const isActivate = action === "activate";

    if (
      !isActivate &&
      !window.confirm(`Suspend ${vendor.store_name}?`)
    ) {
      return;
    }

    try {
      setActionId(vendor.id);
      setError("");
      setSuccess("");

      const path = isActivate
        ? `/admin/vendors/${vendor.id}/activate/`
        : `/admin/vendors/${vendor.id}/suspend/`;

      const payload = isActivate
        ? {}
        : { reason_code: "POLICY_REVIEW" };

      await apiRequest(path, {
        method: "POST",
        body: payload,
      });

      setSuccess(
        isActivate
          ? `${vendor.store_name} activated successfully.`
          : `${vendor.store_name} suspended successfully.`
      );

      await fetchVendors();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId(null);
    }
  };

  const stats = [
    {
      title: "Total Vendors",
      value: counts.all,
      icon: Store,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Active Vendors",
      value: counts.active,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Pending Applications",
      value: counts.pending,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Suspended Vendors",
      value: counts.suspended,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Vendor Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage marketplace sellers and their applications.
          </p>
        </div>

        <button
          onClick={fetchVendors}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Vendor Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            All Vendors
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            View and manage registered marketplace vendors.
          </p>

          {/* Search */}
          <div className="mt-6 flex flex-wrap justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search vendors..."
                className="w-full text-sm text-gray-700 outline-none"
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-gray-100">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => {
                  setActiveTab(tab.value);
                  setPage(1);
                }}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition ${
                  activeTab === tab.value
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab.label}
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
                <th className="px-6 py-4 font-medium">Commission</th>
                <th className="px-6 py-4 font-medium">Join Date</th>
                <th className="px-6 py-4 font-medium">KYC Status</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-14 text-center">
                    <Loader2 className="mx-auto animate-spin text-red-600" />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading vendors...
                    </p>
                  </td>
                </tr>
              ) : vendors.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No vendors found.
                  </td>
                </tr>
              ) : (
                vendors.map((vendor) => (
                  <tr
                    key={vendor.id}
                    className="transition hover:bg-gray-50"
                  >
                    {/* Vendor */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-sm font-semibold text-red-600">
                          {(vendor.store_name || "V")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            {vendor.store_name || "Unnamed Store"}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {vendor.slug || vendor.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Commission */}
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {vendor.commission_rate != null
                        ? `${vendor.commission_rate}%`
                        : "—"}
                    </td>

                    {/* Join Date */}
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDate(vendor.created_at)}
                    </td>

                    {/* KYC */}
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                          kycStyles[vendor.kyc_status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {formatStatus(vendor.kyc_status)}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                          statusStyles[vendor.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {formatStatus(vendor.status)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/vendors/${vendor.id}`}
                          title="View vendor details"
                          aria-label={`View ${vendor.store_name} details`}
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Eye size={17} />
                        </Link>

                        {vendor.status === "PENDING" && (
                          <button
                            title="Activate vendor"
                            onClick={() =>
                              updateAction(vendor, "activate")
                            }
                            disabled={actionId === vendor.id}
                            className="rounded-lg p-2 text-green-600 transition hover:bg-green-50 disabled:opacity-50"
                          >
                            {actionId === vendor.id ? (
                              <Loader2 size={17} className="animate-spin" />
                            ) : (
                              <Check size={17} />
                            )}
                          </button>
                        )}

                        {["PENDING", "ACTIVE", "HOLD"].includes(
                          vendor.status
                        ) && (
                          <button
                            title="Suspend vendor"
                            onClick={() =>
                              updateAction(vendor, "suspend")
                            }
                            disabled={actionId === vendor.id}
                            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            <Ban size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {vendors.length} records · Total {totalCount} vendors
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={!previousPage || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="px-2 text-xs text-gray-500">
              Page {page}
            </span>

            <button
              disabled={!nextPage || loading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
