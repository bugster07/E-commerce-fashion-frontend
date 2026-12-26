
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  TicketPercent,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  Download,
  Filter,
  Copy,
  Pencil,
  Trash2,
  MoreHorizontal,
  CalendarDays,
  Tag,
  Users,
} from "lucide-react";

const initialCoupons = [
  {
    id: "CPN-001",
    code: "WELCOME20",
    description: "Welcome discount for new customers",
    type: "Percentage",
    discount: 20,
    minimum: 999,
    usage: 145,
    limit: 500,
    expiry: "Jan 31, 2027",
    status: "Active",
  },
  {
    id: "CPN-002",
    code: "FLAT500",
    description: "Flat discount on selected purchases",
    type: "Fixed",
    discount: 500,
    minimum: 2499,
    usage: 89,
    limit: 200,
    expiry: "Jan 15, 2027",
    status: "Active",
  },
  {
    id: "CPN-003",
    code: "FESTIVE30",
    description: "Festive season special offer",
    type: "Percentage",
    discount: 30,
    minimum: 1999,
    usage: 250,
    limit: 250,
    expiry: "Dec 20, 2026",
    status: "Expired",
  },
  {
    id: "CPN-004",
    code: "STYLE10",
    description: "Discount on fashion collections",
    type: "Percentage",
    discount: 10,
    minimum: 499,
    usage: 42,
    limit: 300,
    expiry: "Feb 28, 2027",
    status: "Active",
  },
  {
    id: "CPN-005",
    code: "SAVE200",
    description: "Flat discount on your next order",
    type: "Fixed",
    discount: 200,
    minimum: 1499,
    usage: 0,
    limit: 100,
    expiry: "Mar 31, 2027",
    status: "Inactive",
  },
];

const statusStyles = {
  Active: "bg-green-50 text-green-700",
  Inactive: "bg-gray-100 text-gray-600",
  Expired: "bg-red-50 text-red-600",
};

const formatCurrency = (amount) =>
  `₹${amount.toLocaleString("en-IN")}`;

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}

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
  const [coupons, setCoupons] = useState(initialCoupons);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    code: "",
    description: "",
    type: "Percentage",
    discount: "",
    minimum: "",
    usage: "",
    expiry: "",
  };

  const [form, setForm] = useState(emptyForm);

  const counts = {
    all: coupons.length,
    active: coupons.filter((c) => c.status === "Active").length,
    expired: coupons.filter((c) => c.status === "Expired").length,
    usage: coupons.reduce((sum, c) => sum + c.usage, 0),
  };

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const matchesTab =
        activeTab === "All" || coupon.status === activeTab;

      const term = search.toLowerCase();

      const matchesSearch =
        coupon.code.toLowerCase().includes(term) ||
        coupon.description.toLowerCase().includes(term);

      return matchesTab && matchesSearch;
    });
  }, [coupons, activeTab, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (coupon) => {
    setEditingId(coupon.id);
    setForm({
      code: coupon.code,
      description: coupon.description,
      type: coupon.type,
      discount: String(coupon.discount),
      minimum: String(coupon.minimum),
      usage: String(coupon.limit),
      expiry: coupon.expiry,
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const discount = Number(form.discount);
    const minimum = Number(form.minimum);
    const limit = Number(form.usage);

    if (
      !form.code.trim() ||
      !form.description.trim() ||
      !form.expiry ||
      !Number.isFinite(discount) ||
      !Number.isFinite(minimum) ||
      !Number.isFinite(limit) ||
      discount <= 0 ||
      minimum < 0 ||
      limit <= 0 ||
      (form.type === "Percentage" && discount > 100)
    ) {
      alert("Please enter valid coupon details.");
      return;
    }

    const couponData = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      type: form.type,
      discount,
      minimum,
      usage: 0,
      limit,
      expiry: new Date(`${form.expiry}T00:00:00`).toLocaleDateString(
        "en-IN",
        { day: "2-digit", month: "short", year: "numeric" }
      ),
      status: "Active",
    };

    if (editingId) {
      setCoupons((prev) =>
        prev.map((coupon) =>
          coupon.id === editingId
            ? { ...coupon, ...couponData, usage: coupon.usage }
            : coupon
        )
      );
    } else {
      setCoupons((prev) => [
        {
          id: `CPN-${String(Date.now()).slice(-6)}`,
          ...couponData,
        },
        ...prev,
      ]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const toggleStatus = (id) => {
    setCoupons((prev) =>
      prev.map((coupon) => {
        if (coupon.id !== id || coupon.status === "Expired") return coupon;

        return {
          ...coupon,
          status: coupon.status === "Active" ? "Inactive" : "Active",
        };
      })
    );
  };

  const deleteCoupon = (id) => {
    if (!window.confirm("Are you sure you want to delete this coupon?")) {
      return;
    }

    setCoupons((prev) => prev.filter((coupon) => coupon.id !== id));
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      alert("Coupon code copied!");
    } catch {
      alert("Could not copy coupon code.");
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
          <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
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

          {/* Search */}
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

            <button className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
              <Filter size={17} />
              Filters
            </button>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b border-gray-100">
            {["All", "Active", "Inactive", "Expired"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition ${
                  activeTab === tab
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab}
                <span className="ml-2 text-xs text-gray-400">
                  {tab === "All"
                    ? counts.all
                    : coupons.filter((c) => c.status === tab).length}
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
              {filteredCoupons.map((coupon) => (
                <tr key={coupon.id} className="transition hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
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
                    </div>
                  </td>

                  <td className="px-6 py-4 text-sm font-semibold text-red-600">
                    {coupon.type === "Percentage"
                      ? `${coupon.discount}% OFF`
                      : `${formatCurrency(coupon.discount)} OFF`}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {formatCurrency(coupon.minimum)}
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-700">
                      {coupon.usage} / {coupon.limit}
                    </div>
                    <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-red-500"
                        style={{
                          width: `${Math.min(
                            (coupon.usage / coupon.limit) * 100,
                            100
                          )}%`,
                        }}
                      />
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <span className="flex items-center gap-2 text-sm text-gray-500">
                      <CalendarDays size={15} className="text-gray-400" />
                      {coupon.expiry}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={coupon.status} />
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(coupon)}
                        title="Edit coupon"
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Pencil size={16} />
                      </button>

                      {coupon.status !== "Expired" && (
                        <button
                          onClick={() => toggleStatus(coupon.id)}
                          title={
                            coupon.status === "Active"
                              ? "Deactivate coupon"
                              : "Activate coupon"
                          }
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      )}

                      <button
                        onClick={() => deleteCoupon(coupon.id)}
                        title="Delete coupon"
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>

                      <button className="rounded-lg p-2 text-gray-400 hover:bg-gray-100">
                        <MoreHorizontal size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCoupons.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No coupons found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredCoupons.length} of {coupons.length} coupons
          </p>
          <p className="text-xs text-gray-400">Demo data</p>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingId ? "Edit Coupon" : "Create Coupon"}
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
                    value={form.usage}
                    onChange={(e) =>
                      setForm({ ...form, usage: e.target.value })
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

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  {editingId ? "Save Changes" : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
