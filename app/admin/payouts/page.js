
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  IndianRupee,
  Download,
  Filter,
  Building2,
  ArrowUpRight,
  MoreHorizontal,
  Check,
  X,
} from "lucide-react";

const initialPayouts = [
  {
    id: "PAY-001",
    vendor: "Urban Threads",
    owner: "Rahul Sharma",
    amount: 112500,
    method: "Bank Transfer",
    account: "XXXX 4582",
    date: "Dec 24, 2026",
    status: "Completed",
  },
  {
    id: "PAY-002",
    vendor: "Style Avenue",
    owner: "Priya Verma",
    amount: 76500,
    method: "Bank Transfer",
    account: "XXXX 7821",
    date: "Dec 23, 2026",
    status: "Pending",
  },
  {
    id: "PAY-003",
    vendor: "Tech Zone",
    owner: "Amit Gupta",
    amount: 189000,
    method: "UPI",
    account: "amit@upi",
    date: "Dec 22, 2026",
    status: "Completed",
  },
  {
    id: "PAY-004",
    vendor: "Fashion Hub",
    owner: "Sneha Singh",
    amount: 40500,
    method: "Bank Transfer",
    account: "XXXX 9123",
    date: "Dec 21, 2026",
    status: "Failed",
  },
  {
    id: "PAY-005",
    vendor: "Home Essentials",
    owner: "Karan Mehta",
    amount: 85500,
    method: "UPI",
    account: "karan@upi",
    date: "Dec 20, 2026",
    status: "Pending",
  },
  {
    id: "PAY-006",
    vendor: "Urban Threads",
    owner: "Rahul Sharma",
    amount: 55000,
    method: "Bank Transfer",
    account: "XXXX 4582",
    date: "Dec 18, 2026",
    status: "Completed",
  },
];

const statusStyles = {
  Completed: "bg-green-50 text-green-700",
  Pending: "bg-orange-50 text-orange-700",
  Failed: "bg-red-50 text-red-600",
  Rejected: "bg-red-50 text-red-600",
};

const formatCurrency = (amount) =>
  `₹${amount.toLocaleString("en-IN")}`;

function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-medium ${
        statusStyles[status] || "bg-gray-100 text-gray-600"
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

export default function PayoutsPage() {
  const [payouts, setPayouts] = useState(initialPayouts);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");

  const counts = {
    all: payouts.length,
    completed: payouts.filter((p) => p.status === "Completed").length,
    pending: payouts.filter((p) => p.status === "Pending").length,
    failed: payouts.filter(
      (p) => p.status === "Failed" || p.status === "Rejected"
    ).length,
  };

  const totals = {
    all: payouts.reduce((sum, p) => sum + p.amount, 0),
    completed: payouts
      .filter((p) => p.status === "Completed")
      .reduce((sum, p) => sum + p.amount, 0),
    pending: payouts
      .filter((p) => p.status === "Pending")
      .reduce((sum, p) => sum + p.amount, 0),
  };

  const filteredPayouts = useMemo(() => {
    return payouts.filter((payout) => {
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Failed"
          ? payout.status === "Failed" || payout.status === "Rejected"
          : payout.status === activeTab);

      const term = search.toLowerCase();

      const matchesSearch =
        payout.id.toLowerCase().includes(term) ||
        payout.vendor.toLowerCase().includes(term) ||
        payout.owner.toLowerCase().includes(term);

      return matchesTab && matchesSearch;
    });
  }, [payouts, activeTab, search]);

  const updateStatus = (id, status) => {
    setPayouts((prev) =>
      prev.map((payout) =>
        payout.id === id ? { ...payout, status } : payout
      )
    );
  };

  const stats = [
    {
      title: "Total Payouts",
      value: formatCurrency(totals.all),
      icon: Wallet,
      color: "bg-red-50 text-red-600",
      subtitle: `${counts.all} payout records`,
    },
    {
      title: "Completed Payouts",
      value: formatCurrency(totals.completed),
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
      subtitle: `${counts.completed} successful payments`,
    },
    {
      title: "Pending Payouts",
      value: formatCurrency(totals.pending),
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
      subtitle: `${counts.pending} awaiting approval`,
    },
    {
      title: "Failed Payouts",
      value: counts.failed,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
      subtitle: "Failed or rejected requests",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Payouts Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage vendor payment requests and payout transactions.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
          <Download size={17} />
          Export Payouts
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <MetricCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Payout Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-green-100 bg-green-50/50 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-3 text-green-600 shadow-sm">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">
                Successfully Paid
              </p>
              <h3 className="mt-1 text-xl font-bold text-gray-900">
                {formatCurrency(totals.completed)}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-3 text-orange-600 shadow-sm">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">
                Awaiting Approval
              </p>
              <h3 className="mt-1 text-xl font-bold text-gray-900">
                {formatCurrency(totals.pending)}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Payout Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Vendor Payout History
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Review vendor payout requests and transaction status.
          </p>

          {/* Search */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 focus-within:border-red-300 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendor or payout ID..."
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
            {["All", "Pending", "Completed", "Failed"].map((tab) => (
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
                    : tab === "Pending"
                      ? counts.pending
                      : tab === "Completed"
                        ? counts.completed
                        : counts.failed}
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
                <th className="px-6 py-4 font-medium">Payout ID</th>
                <th className="px-6 py-4 font-medium">Vendor</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Payment Method</th>
                <th className="px-6 py-4 font-medium">Account</th>
                <th className="px-6 py-4 font-medium">Request Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredPayouts.map((payout) => (
                <tr
                  key={payout.id}
                  className="transition hover:bg-gray-50"
                >
                  <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                    {payout.id}
                  </td>

                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-gray-800">
                      {payout.vendor}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {payout.owner}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm font-bold text-gray-900">
                    {formatCurrency(payout.amount)}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600">
                    <span className="flex items-center gap-2">
                      <Building2 size={15} className="text-gray-400" />
                      {payout.method}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-500">
                    {payout.account}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-500">
                    {payout.date}
                  </td>

                  <td className="px-6 py-4">
                    <StatusBadge status={payout.status} />
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      {payout.status === "Pending" && (
                        <>
                          <button
                            title="Approve payout"
                            onClick={() =>
                              updateStatus(payout.id, "Completed")
                            }
                            className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                          >
                            <Check size={17} />
                          </button>

                          <button
                            title="Reject payout"
                            onClick={() =>
                              updateStatus(payout.id, "Rejected")
                            }
                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          >
                            <X size={17} />
                          </button>
                        </>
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

              {filteredPayouts.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No payout records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredPayouts.length} of {payouts.length} payouts
          </p>
          <p className="text-xs text-gray-400">Demo data</p>
        </div>
      </div>
    </div>
  );
}
