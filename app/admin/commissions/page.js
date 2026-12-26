
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Wallet,
  TrendingUp,
  IndianRupee,
  Clock,
  CheckCircle2,
  AlertCircle,
  Filter,
  Download,
  MoreHorizontal,
  ArrowUpRight,
  Store,
} from "lucide-react";

const initialCommissions = [
  {
    id: "COM-001",
    vendor: "Urban Threads",
    sales: 125000,
    rate: 10,
    commission: 12500,
    earnings: 112500,
    date: "Dec 24, 2026",
    status: "Paid",
  },
  {
    id: "COM-002",
    vendor: "Style Avenue",
    sales: 85000,
    rate: 10,
    commission: 8500,
    earnings: 76500,
    date: "Dec 23, 2026",
    status: "Pending",
  },
  {
    id: "COM-003",
    vendor: "Tech Zone",
    sales: 210000,
    rate: 10,
    commission: 21000,
    earnings: 189000,
    date: "Dec 22, 2026",
    status: "Paid",
  },
  {
    id: "COM-004",
    vendor: "Fashion Hub",
    sales: 45000,
    rate: 10,
    commission: 4500,
    earnings: 40500,
    date: "Dec 21, 2026",
    status: "Overdue",
  },
  {
    id: "COM-005",
    vendor: "Home Essentials",
    sales: 95000,
    rate: 10,
    commission: 9500,
    earnings: 85500,
    date: "Dec 20, 2026",
    status: "Pending",
  },
];

const statusStyles = {
  Paid: "bg-green-50 text-green-700",
  Pending: "bg-orange-50 text-orange-700",
  Overdue: "bg-red-50 text-red-600",
};

const formatCurrency = (value) =>
  `₹${value.toLocaleString("en-IN")}`;

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-medium ${
        statusStyles[status]
      }`}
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
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-bold text-gray-900">{value}</h2>
      <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
    </div>
  );
}

export default function CommissionsPage() {
  const [commissions, setCommissions] = useState(initialCommissions);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");

  const totals = {
    sales: commissions.reduce((sum, item) => sum + item.sales, 0),
    commission: commissions.reduce(
      (sum, item) => sum + item.commission,
      0
    ),
    earnings: commissions.reduce(
      (sum, item) => sum + item.earnings,
      0
    ),
    pending: commissions
      .filter((item) => item.status !== "Paid")
      .reduce((sum, item) => sum + item.commission, 0),
  };

  const counts = {
    all: commissions.length,
    paid: commissions.filter((c) => c.status === "Paid").length,
    pending: commissions.filter((c) => c.status === "Pending").length,
    overdue: commissions.filter((c) => c.status === "Overdue").length,
  };

  const filteredCommissions = useMemo(() => {
    return commissions.filter((item) => {
      const matchesTab =
        activeTab === "All" || item.status === activeTab;

      const term = search.toLowerCase();

      const matchesSearch =
        item.vendor.toLowerCase().includes(term) ||
        item.id.toLowerCase().includes(term);

      return matchesTab && matchesSearch;
    });
  }, [commissions, activeTab, search]);

  const markAsPaid = (id) => {
    setCommissions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "Paid" } : item
      )
    );
  };

  const stats = [
    {
      title: "Total Sales",
      value: formatCurrency(totals.sales),
      icon: TrendingUp,
      color: "bg-blue-50 text-blue-600",
      subtitle: "Gross vendor sales",
    },
    {
      title: "Platform Commission",
      value: formatCurrency(totals.commission),
      icon: Wallet,
      color: "bg-red-50 text-red-600",
      subtitle: "Total commission generated",
    },
    {
      title: "Vendor Earnings",
      value: formatCurrency(totals.earnings),
      icon: Store,
      color: "bg-green-50 text-green-600",
      subtitle: "After platform commission",
    },
    {
      title: "Unpaid Commission",
      value: formatCurrency(totals.pending),
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
      subtitle: "Pending and overdue",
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
            Track platform revenue and vendor commission records.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
          <Download size={17} />
          Export Report
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <MetricCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Commission Info */}
      <div className="rounded-2xl border border-red-100 bg-red-50/50 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-white p-3 text-red-600 shadow-sm">
            <IndianRupee size={22} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              Platform Commission Rate
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              The sample records currently use a 10% commission rate.
              Actual rates should come from your platform's commission
              configuration.
            </p>
          </div>
        </div>
      </div>

      {/* Commission Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Vendor Commission Records
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Monitor sales, platform commission and vendor earnings.
          </p>

          {/* Search and Filters */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendor or commission ID..."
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
            {["All", "Paid", "Pending", "Overdue"].map((tab) => (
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
                    : tab === "Paid"
                      ? counts.paid
                      : tab === "Pending"
                        ? counts.pending
                        : counts.overdue}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500">
                <th className="px-6 py-4 font-medium">Commission ID</th>
                <th className="px-6 py-4 font-medium">Vendor</th>
                <th className="px-6 py-4 font-medium">Total Sales</th>
                <th className="px-6 py-4 font-medium">Rate</th>
                <th className="px-6 py-4 font-medium">Commission</th>
                <th className="px-6 py-4 font-medium">Vendor Earnings</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCommissions.map((item) => (
                <tr key={item.id} className="transition hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                    {item.id}
                  </td>

                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-gray-800">
                      {item.vendor}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">
                    {formatCurrency(item.sales)}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    {item.rate}%
                  </td>

                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                    {formatCurrency(item.commission)}
                  </td>

                  <td className="px-6 py-4 text-sm font-semibold text-green-700">
                    {formatCurrency(item.earnings)}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-500">
                    {item.date}
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={item.status} />
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {item.status !== "Paid" && (
                        <button
                          title="Mark as paid"
                          onClick={() => markAsPaid(item.id)}
                          className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                        >
                          <CheckCircle2 size={17} />
                        </button>
                      )}

                      <button
                        title="More options"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                      >
                        <MoreHorizontal size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCommissions.length === 0 && (
                <tr>
                  <td
                    colSpan="9"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No commission records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredCommissions.length} of {commissions.length} records
          </p>
          <p className="text-xs text-gray-400">Demo data</p>
        </div>
      </div>
    </div>
  );
}
