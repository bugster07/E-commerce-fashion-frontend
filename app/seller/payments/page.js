
"use client";

import { useMemo, useState } from "react";
import {
  IndianRupee,
  Wallet,
  TrendingUp,
  Clock,
  Search,
  ArrowDownToLine,
  ArrowUpRight,
  CreditCard,
  Building2,
  CalendarDays,
  Download,
  X,
  CheckCircle,
  Receipt,
} from "lucide-react";

const initialTransactions = [
  { id: "TXN-1024", order: "STY-1024", customer: "Aarav Sharma", date: "26 Dec 2026", amount: 2499, method: "UPI", status: "Completed" },
  { id: "TXN-1023", order: "STY-1023", customer: "Priya Verma", date: "25 Dec 2026", amount: 4599, method: "Credit Card", status: "Completed" },
  { id: "TXN-1022", order: "STY-1022", customer: "Rahul Gupta", date: "25 Dec 2026", amount: 1299, method: "UPI", status: "Pending" },
  { id: "TXN-1021", order: "STY-1021", customer: "Ananya Singh", date: "24 Dec 2026", amount: 3299, method: "Debit Card", status: "Completed" },
  { id: "TXN-1020", order: "STY-1020", customer: "Rohan Mehta", date: "24 Dec 2026", amount: 1899, method: "Net Banking", status: "Failed" },
  { id: "TXN-1019", order: "STY-1019", customer: "Sneha Patel", date: "23 Dec 2026", amount: 5999, method: "UPI", status: "Completed" },
];

const initialPayouts = [
  { id: "PAY-501", date: "22 Dec 2026", amount: 18500, method: "Bank Transfer", status: "Completed" },
  { id: "PAY-500", date: "18 Dec 2026", amount: 12000, method: "Bank Transfer", status: "Completed" },
  { id: "PAY-499", date: "15 Dec 2026", amount: 8500, method: "Bank Transfer", status: "Processing" },
];

const transactionStyles = {
  Completed: "bg-green-50 text-green-700",
  Pending: "bg-amber-50 text-amber-700",
  Failed: "bg-red-50 text-red-600",
};

const payoutStyles = {
  Completed: "bg-green-50 text-green-700",
  Processing: "bg-blue-50 text-blue-700",
  Pending: "bg-amber-50 text-amber-700",
};

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-gray-900">{value}</h3>
      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function SellerPaymentsPage() {
  const [transactions] = useState(initialTransactions);
  const [payouts, setPayouts] = useState(initialPayouts);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [activeTab, setActiveTab] = useState("Transactions");
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [message, setMessage] = useState("");

  const availableBalance = 42500;
  const pendingBalance = 8500;
  const totalEarnings = 245800;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesSearch =
        transaction.id.toLowerCase().includes(search.toLowerCase()) ||
        transaction.order.toLowerCase().includes(search.toLowerCase()) ||
        transaction.customer.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        filter === "All" || transaction.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [transactions, search, filter]);

  const handlePayout = (e) => {
    e.preventDefault();

    const amount = Number(payoutAmount);

    if (!amount || amount <= 0) {
      setMessage("Please enter a valid payout amount.");
      return;
    }

    if (amount > availableBalance) {
      setMessage("Insufficient available balance.");
      return;
    }

    setPayouts((prev) => [
      {
        id: `PAY-${Date.now().toString().slice(-5)}`,
        date: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        amount,
        method: "Bank Transfer",
        status: "Pending",
      },
      ...prev,
    ]);

    setMessage("Demo payout request created successfully.");
    setPayoutAmount("");
    setShowPayoutModal(false);
  };

  const downloadTransactions = () => {
    const headers = ["Transaction ID", "Order ID", "Customer", "Date", "Amount", "Method", "Status"];
    const rows = transactions.map((t) => [
      t.id, t.order, t.customer, t.date, t.amount, t.method, t.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "seller-transactions.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your earnings, transactions and payouts.
          </p>
        </div>

        <button
          onClick={() => {
            setMessage("");
            setShowPayoutModal(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600"
        >
          <ArrowDownToLine size={17} />
          Request Payout
        </button>
      </div>

      {/* Demo Notice */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Demo payment data: Earnings, transactions and payout requests are illustrative. Actual payment gateway and bank integration are not connected.
      </div>

      {/* Success / Error Message */}
      {message && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{message}</span>
          <button onClick={() => setMessage("")}><X size={16} /></button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Earnings"
          value={`₹${totalEarnings.toLocaleString("en-IN")}`}
          icon={IndianRupee}
          color="bg-red-50 text-red-600"
          description="Illustrative lifetime earnings"
        />
        <StatCard
          title="Available Balance"
          value={`₹${availableBalance.toLocaleString("en-IN")}`}
          icon={Wallet}
          color="bg-green-50 text-green-600"
          description="Illustrative withdrawable balance"
        />
        <StatCard
          title="Pending Payouts"
          value={`₹${pendingBalance.toLocaleString("en-IN")}`}
          icon={Clock}
          color="bg-amber-50 text-amber-600"
          description="Illustrative pending amount"
        />
        <StatCard
          title="Completed Transactions"
          value={transactions.filter((t) => t.status === "Completed").length}
          icon={TrendingUp}
          color="bg-blue-50 text-blue-600"
          description="In the displayed sample records"
        />
      </div>

      {/* Bank Account */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gray-100 p-3 text-gray-600">
              <Building2 size={23} />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Payout Account</h2>
              <p className="mt-1 text-sm text-gray-500">Demo Bank Account</p>
            </div>
          </div>

          <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
            Demo Details
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-gray-400">Account Holder</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">Styla Store</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Account Number</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">XXXX XXXX 4582</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">IFSC Code</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">DEMO0001234</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div className="flex gap-5">
            {["Transactions", "Payouts"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 pb-2 text-sm font-semibold transition ${
                  activeTab === tab
                    ? "border-red-500 text-red-600"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "Transactions" && (
            <button
              onClick={downloadTransactions}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              <Download size={15} />
              Export CSV
            </button>
          )}
        </div>

        {activeTab === "Transactions" ? (
          <>
            <div className="flex flex-col gap-3 p-5 sm:flex-row">
              <div className="relative flex-1">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search transaction, order or customer..."
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-400 sm:w-44"
              >
                <option value="All">All Status</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Payment Method</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-800">{transaction.id}</p>
                        <p className="mt-1 text-xs text-gray-400">Order #{transaction.order}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-700">{transaction.customer}</td>
                      <td className="px-5 py-4 text-sm text-gray-500">{transaction.date}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-2 text-sm text-gray-600">
                          <CreditCard size={15} /> {transaction.method}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                        ₹{transaction.amount.toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${transactionStyles[transaction.status]}`}>
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}

                  {filteredTransactions.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center text-sm text-gray-500">
                        No transactions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
              Showing {filteredTransactions.length} of {transactions.length} transactions
            </div>
          </>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Payout ID</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payouts.map((payout) => (
                  <tr key={payout.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">{payout.id}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{payout.date}</td>
                    <td className="px-5 py-4 text-sm text-gray-600">{payout.method}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-gray-900">₹{payout.amount.toLocaleString("en-IN")}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${payoutStyles[payout.status]}`}>
                        {payout.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {payouts.length === 0 && <p className="py-10 text-center text-sm text-gray-500">No payouts found.</p>}
          </div>
        )}
      </div>

      {/* Payout Modal */}
      {showPayoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handlePayout} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Request Payout</h2>
                <p className="mt-1 text-sm text-gray-500">Request a transfer to your payout account.</p>
              </div>
              <button type="button" onClick={() => setShowPayoutModal(false)} className="text-gray-400 hover:text-gray-700">
                <X size={21} />
              </button>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Available Balance</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                ₹{availableBalance.toLocaleString("en-IN")}
              </p>
            </div>

            <label className="mt-5 block text-sm font-medium text-gray-700">
              Payout Amount (₹)
            </label>
            <input
              type="number"
              min="1"
              max={availableBalance}
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
              placeholder="Enter amount"
              className="mt-2 w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
            />

            <div className="mt-4 flex items-center gap-3 rounded-lg border border-gray-100 p-3">
              <Building2 size={20} className="text-gray-500" />
              <div>
                <p className="text-sm font-semibold text-gray-800">Demo Bank Account</p>
                <p className="text-xs text-gray-400">XXXX XXXX 4582</p>
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              This is a frontend demo. No actual money will be transferred.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowPayoutModal(false)}
                className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-lg bg-red-500 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
              >
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
