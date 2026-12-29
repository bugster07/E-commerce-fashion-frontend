"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
import {
  Search,
  TicketPercent,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  Download,
  Copy,
  Pencil,
  Trash2,
  CalendarDays,
  Users,
  X,
  AlertCircle,
} from "lucide-react";

const emptyForm = {
  code: "",
  description: "",
  type: "Percentage",
  discount: "",
  minimum: "",
  usageLimit: "",
  expiry: "",
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function MetricCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <h2 className="mt-4 text-3xl font-bold text-gray-900">{value}</h2>
      <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

export default function CouponsPage() {
  const API = "admin/promotions/marketplace/coupons/";
  const [rows, setRows] = useState([]);
  const [totals, setTotals] = useState({});
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), page_size: "20" });
    if (query) params.set("search", query);
    if (activeTab !== "All") params.set("effective_status", activeTab.toUpperCase());
    setLoading(true);
    apiRequest(`${API}?${params}`)
      .then((data) => active && setRows(data.results))
      .catch((err) => {
        if (!active) return;
        setRows([]);
        setMessage(err.message);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, query, activeTab, reloadKey]);

  useEffect(() => {
    const getCount = (filter) =>
      apiRequest(`${API}?page_size=1${filter}`).then((d) => d.count);
    Promise.all(
      ["", "&effective_status=ACTIVE", "&effective_status=INACTIVE", "&effective_status=EXPIRED"].map(getCount)
    )
      .then(([All, Active, Inactive, Expired]) =>
        setTotals({ All, Active, Inactive, Expired })
      )
      .catch(() => setTotals({}));
  }, [reloadKey]);

  const coupons = rows.map((c) => ({
    ...c,
    type: c.discount_type === "PERCENTAGE" ? "Percentage" : "Fixed",
    discount: Number(c.discount_value),
    minimum: c.min_purchase_amount,
    usage: "—",
    limit: c.global_usage_limit ?? "∞",
    expiry: c.ends_at
      ? new Date(c.ends_at).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" })
      : "No expiry",
    status: c.effective_status,
  }));
  const counts = {
    all: totals.All ?? "—",
    active: totals.Active ?? "—",
    expired: totals.Expired ?? "—",
    usage: "—",
  };
  const totalPages = Math.max(1, Math.ceil((totals[activeTab] || 0) / 20));

  const toggleCoupon = async (coupon) => {
    const action = coupon.is_active ? "deactivate" : "activate";
    setBusy(true);
    try {
      await apiRequest(`${API}${coupon.id}/${action}/`, { method: "POST" });
      setMessage(`Coupon ${coupon.code} ${action}d.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const stats = [
    {
      title: "Total Coupons",
      value: counts.all,
      icon: TicketPercent,
      color: "bg-red-50 text-red-600",
      subtitle: "All created coupons",
    },
    {
      title: "Active Coupons",
      value: counts.active,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
      subtitle: "Currently available",
    },
    {
      title: "Expired Coupons",
      value: counts.expired,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
      subtitle: "No longer valid",
    },
    {
      title: "Total Usage",
      value: counts.usage,
      icon: Users,
      color: "bg-orange-50 text-orange-600",
      subtitle: "Total coupon redemptions",
    },
  ];

  const openCreateModal = () => {
    setForm(emptyForm);
    setMessage("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const discount = Number(form.discount);
    const minimum = Number(form.minimum);
    const usageLimit = Number(form.usageLimit);

    if (
      !form.code.trim() ||
      !form.description.trim() ||
      !form.expiry ||
      !Number.isFinite(discount) ||
      !Number.isFinite(minimum) ||
      !Number.isFinite(usageLimit) ||
      discount <= 0 ||
      minimum < 0 ||
      usageLimit <= 0 ||
      (form.type === "Percentage" && discount > 100)
    ) {
      setMessage("Please enter valid coupon details.");
      return;
    }

    setBusy(true);
    try {
      await apiRequest(API, {
        method: "POST",
        body: {
          code: form.code.trim(),
          name: form.code.trim(),
          description: form.description.trim(),
          discount_type: form.type === "Percentage" ? "PERCENTAGE" : "FIXED_AMOUNT",
          discount_value: discount.toFixed(2),
          currency: "INR",
          min_purchase_amount: minimum.toFixed(2),
          global_usage_limit: usageLimit,
          starts_at: new Date().toISOString(),
          ends_at: `${form.expiry}T23:59:59+05:30`,
        },
      });
      setShowModal(false);
      setMessage("Coupon created.");
      setPage(1);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Coupon code copied!");
    } catch {
      setMessage("Could not copy coupon code.");
    }
  };

  const exportCoupons = () => {
    if (!coupons.length) {
      setMessage("No coupon records are available to export.");
      return;
    }

    const headers = [
      "Code",
      "Description",
      "Status",
      "Discount",
      "Expiry",
    ];

    const rows = coupons.map((coupon) => [
      coupon.code,
      coupon.description,
      coupon.status,
      coupon.discount,
      coupon.expiry,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "coupons.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Coupons Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create, manage and monitor marketplace discount coupons.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCoupons}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <Download size={17} />
            Export
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700"
          >
            <Plus size={17} />
            Create Coupon
          </button>
        </div>
      </div>

      {message && !showModal && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-600" />
          <p className="text-sm text-amber-800">{message}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <MetricCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Coupon Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            All Coupons
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Manage promotional offers and discount codes.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search coupon code..."
                className="w-full text-sm text-gray-700 outline-none"
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-gray-100">
            {["All", "Active", "Inactive", "Expired"].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setPage(1);
                }}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition ${
                  activeTab === tab
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab}
                <span className="ml-2 text-xs text-gray-400">
                  {totals[tab] ?? "—"}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500">
                <th className="px-6 py-4 font-medium">Coupon</th>
                <th className="px-6 py-4 font-medium">Discount</th>
                <th className="px-6 py-4 font-medium">Min. Order</th>
                <th className="px-6 py-4 font-medium">Usage</th>
                <th className="px-6 py-4 font-medium">Expiry Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {!loading && coupons.map((coupon) => (
                <tr key={coupon.id} className="transition hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-gray-800">
                        {coupon.code}
                      </p>
                      <button
                        onClick={() => copyCode(coupon.code)}
                        title="Copy coupon code"
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      {coupon.description}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm font-semibold text-red-600">
                    {coupon.type === "Percentage"
                      ? `${coupon.discount}% OFF`
                      : `${formatCurrency(coupon.discount)} OFF`}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatCurrency(coupon.minimum)}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">
                    {coupon.usage} / {coupon.limit}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-500">
                    <span className="flex items-center gap-2">
                      <CalendarDays size={15} />
                      {coupon.expiry}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs text-gray-600">
                      {coupon.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-400">
                    <button
                      onClick={() => toggleCoupon(coupon)}
                      disabled={busy || !coupon.allowed_actions.includes(coupon.is_active ? "deactivate" : "activate")}
                      className="font-semibold text-red-600 disabled:opacity-40"
                    >
                      {coupon.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}

              {(loading || coupons.length === 0) && (
                <tr>
                  <td colSpan="7" className="py-14 text-center">
                    <TicketPercent
                      size={32}
                      className="mx-auto mb-3 text-gray-300"
                    />
                    <p className="font-semibold text-gray-700">
                      {loading ? "Loading coupons..." : "No coupon records available"}
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try another tab or search.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {coupons.length} of {totals[activeTab] ?? "—"} coupons
          </p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <button type="button" disabled={loading || page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 font-semibold disabled:opacity-50">Previous</button>
            <span>{page} / {totalPages}</span>
            <button type="button" disabled={loading || page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 font-semibold disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {/* Create Coupon Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Create Coupon
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the coupon details below.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Coupon Code
                </label>
                <input
                  required
                  maxLength={30}
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="e.g. WELCOME20"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <input
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Enter coupon description"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Discount Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-red-400"
                  >
                    <option>Percentage</option>
                    <option>Fixed</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Discount Value
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    max={form.type === "Percentage" ? "100" : undefined}
                    value={form.discount}
                    onChange={(e) =>
                      setForm({ ...form, discount: e.target.value })
                    }
                    placeholder="20"
                    className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-red-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Minimum Order (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.minimum}
                    onChange={(e) =>
                      setForm({ ...form, minimum: e.target.value })
                    }
                    placeholder="999"
                    className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-red-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Usage Limit
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.usageLimit}
                    onChange={(e) =>
                      setForm({ ...form, usageLimit: e.target.value })
                    }
                    placeholder="500"
                    className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-red-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Expiry Date
                </label>
                <input
                  required
                  type="date"
                  value={form.expiry}
                  onChange={(e) =>
                    setForm({ ...form, expiry: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              {message && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  {message}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Close
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  {busy ? "Saving..." : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}