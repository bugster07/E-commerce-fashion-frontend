
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Store,
  CalendarDays,
  CheckCircle2,
  Clock,
  XCircle,
  ShieldCheck,
  FileText,
  Eye,
  MoreHorizontal,
  Wallet,
  Loader2,
  RefreshCw,
  AlertCircle,
  History,
  Ban,
  Check,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const tabs = [
  "Overview",
  "Documents",
  "Activity",
  "Products",
  "Orders",
  "Payments",
];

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

function formatStatus(value) {
  if (!value) return "Not available";

  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status, type = "vendor" }) {
  const styles = type === "kyc" ? kycStyles : statusStyles;

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="rounded-lg bg-red-50 p-2 text-red-600">
        <Icon size={17} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-gray-800">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, subtitle }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{label}</p>
        <div className="rounded-lg bg-red-50 p-2 text-red-600">
          <Icon size={19} />
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-bold text-gray-900">
        {value}
      </h3>

      <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-200 px-5 py-12 text-center">
      <AlertCircle size={30} className="mx-auto text-gray-300" />

      <p className="mt-3 text-sm font-semibold text-gray-700">
        {title}
      </p>

      <p className="mt-1 text-xs text-gray-400">
        {description}
      </p>
    </div>
  );
}

export default function VendorDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const vendorId = params.id;

  const [activeTab, setActiveTab] = useState("Overview");

  const [vendor, setVendor] = useState(null);
  const [kyc, setKyc] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getErrorMessage = (err) =>
    err?.response?.data?.detail ||
    err?.message ||
    "Something went wrong. Please try again.";

  const fetchVendor = useCallback(async () => {
    if (!vendorId) return;

    try {
      setLoading(true);
      setError("");

      const response = await apiRequest(
        `/admin/vendors/${vendorId}/`
      );

      setVendor(response);
    } catch (err) {
      setError(getErrorMessage(err));
      setVendor(null);
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  const fetchKyc = useCallback(async () => {
    try {
      const response = await apiRequest(
        `/admin/vendors/${vendorId}/kyc/`
      );

      setKyc(response);
    } catch (err) {
      setKyc(null);
      console.error("KYC loading:", getErrorMessage(err));
    }
  }, [vendorId]);

  const fetchDocuments = useCallback(async () => {
    try {
      setDocumentsLoading(true);

      const response = await apiRequest(
        `/admin/vendors/${vendorId}/documents/?page=1&page_size=100`
      );

      setDocuments(response?.results || []);
    } catch (err) {
      setDocuments([]);
      setError(getErrorMessage(err));
    } finally {
      setDocumentsLoading(false);
    }
  }, [vendorId]);

  const fetchHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);

      const response = await apiRequest(
        `/admin/vendors/${vendorId}/history/?page=1&page_size=50`
      );

      setHistory(response?.results || []);
    } catch (err) {
      setHistory([]);
      setError(getErrorMessage(err));
    } finally {
      setHistoryLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    fetchVendor();
    fetchKyc();
  }, [fetchVendor, fetchKyc]);

  useEffect(() => {
    if (activeTab === "Documents") {
      fetchDocuments();
    }

    if (activeTab === "Activity") {
      fetchHistory();
    }
  }, [activeTab, fetchDocuments, fetchHistory]);

  const handleVendorAction = async (action) => {
    const isActivate = action === "activate";

    if (
      !isActivate &&
      !window.confirm("Are you sure you want to suspend this vendor?")
    ) {
      return;
    }

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const endpoint = isActivate
        ? `/admin/vendors/${vendorId}/activate/`
        : `/admin/vendors/${vendorId}/suspend/`;

      await apiRequest(endpoint, {
        method: "POST",
        body: isActivate ? {} : { reason_code: "POLICY_REVIEW" },
      });

      setSuccess(
        isActivate
          ? "Vendor activated successfully."
          : "Vendor suspended successfully."
      );

      await fetchVendor();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <Loader2 size={35} className="animate-spin text-red-600" />
        <p className="mt-4 text-sm text-gray-500">
          Loading vendor details...
        </p>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Store size={42} className="text-gray-300" />

        <h2 className="mt-4 text-xl font-bold text-gray-800">
          Vendor not found
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {error || "This vendor could not be found."}
        </p>

        <button
          onClick={() => router.push("/admin/vendors")}
          className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          Back to Vendors
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.push("/admin/vendors")}
            className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600"
          >
            <ArrowLeft size={17} />
            Back to Vendors
          </button>

          <h1 className="text-2xl font-bold text-gray-900">
            Vendor Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage vendor profile, KYC and account activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              fetchVendor();
              fetchKyc();
            }}
            disabled={loading}
            className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50"
            title="Refresh"
          >
            <RefreshCw size={17} />
          </button>

          {vendor.status === "PENDING" && (
            <button
              onClick={() => handleVendorAction("activate")}
              disabled={actionLoading}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
            >
              {actionLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Check size={16} />
              )}
              Activate Vendor
            </button>
          )}

          {["PENDING", "ACTIVE", "HOLD"].includes(vendor.status) && (
            <button
              onClick={() => handleVendorAction("suspend")}
              disabled={actionLoading}
              className="flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <Ban size={16} />
              Suspend
            </button>
          )}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      {/* Vendor Profile */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Store size={30} />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-gray-900">
                  {vendor.store_name || "Unnamed Store"}
                </h2>

                <StatusBadge status={vendor.status} />
              </div>

              <p className="mt-1 text-sm text-gray-500">
                {vendor.slug || "No store slug"}
              </p>

              <p className="mt-2 text-xs text-gray-400">
                Vendor ID: {vendor.id}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-gray-50 px-4 py-3">
            <p className="text-xs text-gray-500">KYC Status</p>

            <div className="mt-2">
              <StatusBadge status={kyc?.state} type="kyc" />
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-5 border-t border-gray-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <InfoItem
            icon={Store}
            label="Store Name"
            value={vendor.store_name}
          />

          <InfoItem
            icon={ShieldCheck}
            label="Store Slug"
            value={vendor.slug}
          />

          <InfoItem
            icon={CalendarDays}
            label="Registered On"
            value={formatDate(vendor.created_at)}
          />

          <InfoItem
            icon={CalendarDays}
            label="Last Updated"
            value={formatDate(vendor.updated_at)}
          />
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={ShieldCheck}
          label="Vendor Status"
          value={formatStatus(vendor.status)}
          subtitle="Current account status"
        />

        <MetricCard
          icon={FileText}
          label="KYC Status"
          value={formatStatus(kyc?.state)}
          subtitle="Latest KYC revision"
        />

        <MetricCard
          icon={Wallet}
          label="Commission Rate"
          value={
            vendor.commission_rate != null
              ? `${vendor.commission_rate}%`
              : "—"
          }
          subtitle="Configured vendor commission"
        />

        <MetricCard
          icon={Clock}
          label="KYC Revision"
          value={kyc?.revision ?? "—"}
          subtitle="Latest revision number"
        />
      </div>

      {/* Tabs */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex gap-6 overflow-x-auto border-b border-gray-100 px-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap border-b-2 py-4 text-sm font-semibold transition ${
                activeTab === tab
                  ? "border-red-600 text-red-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Overview */}
          {activeTab === "Overview" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <h3 className="font-bold text-gray-900">
                  Vendor Information
                </h3>

                <div className="mt-5 space-y-5">
                  <InfoItem
                    icon={Store}
                    label="Store Name"
                    value={vendor.store_name}
                  />

                  <InfoItem
                    icon={ShieldCheck}
                    label="Store Slug"
                    value={vendor.slug}
                  />

                  <InfoItem
                    icon={CalendarDays}
                    label="Registration Date"
                    value={formatDate(vendor.created_at)}
                  />

                  <InfoItem
                    icon={CalendarDays}
                    label="Last Updated"
                    value={formatDate(vendor.updated_at)}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-gray-50 p-5">
                <h3 className="font-bold text-gray-900">
                  KYC Information
                </h3>

                {kyc ? (
                  <div className="mt-5 space-y-5">
                    <InfoItem
                      icon={FileText}
                      label="KYC Revision"
                      value={kyc.revision}
                    />

                    <InfoItem
                      icon={ShieldCheck}
                      label="KYC Status"
                      value={formatStatus(kyc.state)}
                    />

                    <InfoItem
                      icon={CheckCircle2}
                      label="Identity Check"
                      value={formatStatus(kyc.identity_check)}
                    />

                    <InfoItem
                      icon={CalendarDays}
                      label="Submitted On"
                      value={formatDate(kyc.submitted_at)}
                    />

                    {kyc.masked && (
                      <div className="border-t border-gray-200 pt-4">
                        <p className="mb-3 text-xs font-semibold text-gray-500">
                          Masked Verification Details
                        </p>

                        {kyc.masked.legal_name_masked && (
                          <p className="mb-2 text-sm text-gray-700">
                            Legal Name: {kyc.masked.legal_name_masked}
                          </p>
                        )}

                        {kyc.masked.pan_masked && (
                          <p className="mb-2 text-sm text-gray-700">
                            PAN: {kyc.masked.pan_masked}
                          </p>
                        )}

                        {kyc.masked.tax_id_masked && (
                          <p className="text-sm text-gray-700">
                            Tax ID: {kyc.masked.tax_id_masked}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-gray-400">
                    KYC information is unavailable or permission is missing.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Documents */}
          {activeTab === "Documents" && (
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-gray-900">
                    Verification Documents
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Document metadata across vendor KYC revisions.
                  </p>
                </div>

                <button
                  onClick={fetchDocuments}
                  disabled={documentsLoading}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>
              </div>

              {documentsLoading ? (
                <div className="py-10 text-center">
                  <Loader2 className="mx-auto animate-spin text-red-600" />
                  <p className="mt-3 text-sm text-gray-500">
                    Loading documents...
                  </p>
                </div>
              ) : documents.length === 0 ? (
                <EmptyState
                  title="No documents found"
                  description="No document metadata is available for this vendor."
                />
              ) : (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-100 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-red-50 p-3 text-red-600">
                          <FileText size={20} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            {formatStatus(doc.kind)}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {doc.media_type || "Unknown type"}
                            {doc.byte_size
                              ? ` · ${(doc.byte_size / 1024).toFixed(1)} KB`
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <StatusBadge
                          status={doc.state}
                          type="kyc"
                        />

                        <span className="text-xs text-gray-400">
                          {formatDate(doc.reviewed_at)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-4 text-xs text-gray-400">
                The documented endpoint returns audited document metadata,
                not the original document file.
              </p>
            </div>
          )}

          {/* Activity */}
          {activeTab === "Activity" && (
            <div>
              <h3 className="mb-5 font-bold text-gray-900">
                Vendor Activity History
              </h3>

              {historyLoading ? (
                <div className="py-10 text-center">
                  <Loader2 className="mx-auto animate-spin text-red-600" />
                  <p className="mt-3 text-sm text-gray-500">
                    Loading activity...
                  </p>
                </div>
              ) : history.length === 0 ? (
                <EmptyState
                  title="No activity available"
                  description="No vendor history events were returned."
                />
              ) : (
                <div className="space-y-4">
                  {history.map((item, index) => (
                    <div
                      key={`${item.sequence}-${index}`}
                      className="flex gap-4 rounded-xl border border-gray-100 p-4"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                        <History size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-800">
                            {formatStatus(item.event)}
                          </p>

                          <span className="text-xs text-gray-400">
                            {formatDate(item.created_at)}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-gray-500">
                          {item.before
                            ? `Previous: ${formatStatus(item.before)}`
                            : "Initial event"}
                          {item.after
                            ? ` → ${formatStatus(item.after)}`
                            : ""}
                        </p>

                        {item.reason && (
                          <p className="mt-2 text-xs text-gray-500">
                            Reason: {item.reason}
                          </p>
                        )}

                        <p className="mt-2 text-xs text-gray-400">
                          Sequence: {item.sequence} · Actor ID:{" "}
                          {item.actor_id ?? "—"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Products */}
          {activeTab === "Products" && (
            <EmptyState
              title="Vendor-specific product listing not connected"
              description="The current API contract does not provide a confirmed vendor-scoped product listing for this page."
            />
          )}

          {/* Orders */}
          {activeTab === "Orders" && (
            <EmptyState
              title="Vendor-specific orders not connected"
              description="A confirmed vendor-scoped order endpoint is needed to show this vendor's orders."
            />
          )}

          {/* Payments */}
          {activeTab === "Payments" && (
            <div>
              <h3 className="mb-5 font-bold text-gray-900">
                Payment & Payout Summary
              </h3>

              <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center">
                <Wallet size={32} className="mx-auto text-gray-300" />

                <p className="mt-3 text-sm font-semibold text-gray-700">
                  Payout data is not available yet
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Vendor payout ledger, settlement history and transfer
                  details require a payout API.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
