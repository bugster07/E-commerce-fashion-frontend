
"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Search,
  Download,
  CalendarDays,
  ShoppingBag,
  Clock3,
  Truck,
  CheckCircle2,
  XCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  IndianRupee,
} from "lucide-react";

const initialOrders = [
  {
    id: "STY-1048",
    customer: "Aarav Sharma",
    email: "aarav@gmail.com",
    date: "27 Dec 2026",
    amount: 1499,
    items: 2,
    payment: "Paid",
    status: "Delivered",
  },
  {
    id: "STY-1047",
    customer: "Priya Verma",
    email: "priya@gmail.com",
    date: "26 Dec 2026",
    amount: 2899,
    items: 1,
    payment: "Paid",
    status: "Processing",
  },
  {
    id: "STY-1046",
    customer: "Rohan Singh",
    email: "rohan@gmail.com",
    date: "26 Dec 2026",
    amount: 1999,
    items: 3,
    payment: "Paid",
    status: "Shipped",
  },
  {
    id: "STY-1045",
    customer: "Ananya Gupta",
    email: "ananya@gmail.com",
    date: "25 Dec 2026",
    amount: 3499,
    items: 2,
    payment: "Pending",
    status: "Pending",
  },
  {
    id: "STY-1044",
    customer: "Kabir Mehta",
    email: "kabir@gmail.com",
    date: "25 Dec 2026",
    amount: 1299,
    items: 1,
    payment: "Paid",
    status: "Delivered",
  },
  {
    id: "STY-1043",
    customer: "Meera Joshi",
    email: "meera@gmail.com",
    date: "24 Dec 2026",
    amount: 4599,
    items: 4,
    payment: "Paid",
    status: "Cancelled",
  },
  {
    id: "STY-1042",
    customer: "Ishaan Kapoor",
    email: "ishaan@gmail.com",
    date: "24 Dec 2026",
    amount: 2199,
    items: 2,
    payment: "Paid",
    status: "Processing",
  },
  {
    id: "STY-1041",
    customer: "Diya Malhotra",
    email: "diya@gmail.com",
    date: "23 Dec 2026",
    amount: 1799,
    items: 1,
    payment: "Pending",
    status: "Pending",
  },
];

const statusStyles = {
  Delivered: "bg-green-50 text-green-700",
  Processing: "bg-blue-50 text-blue-700",
  Shipped: "bg-purple-50 text-purple-700",
  Pending: "bg-amber-50 text-amber-700",
  Cancelled: "bg-red-50 text-red-700",
};

const paymentStyles = {
  Paid: "bg-green-50 text-green-700",
  Pending: "bg-amber-50 text-amber-700",
};

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
      <h2 className="mt-4 text-2xl font-bold text-gray-900">{value}</h2>
    </div>
  );
}

export default function OrdersPage() {
  const [orders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const pageSize = 6;

  const filters = [
    "All",
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase()) ||
        order.email.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        activeFilter === "All" || order.status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Pending Orders",
      value: orders.filter((o) => o.status === "Pending").length,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Shipped Orders",
      value: orders.filter((o) => o.status === "Shipped").length,
      icon: Truck,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Delivered Orders",
      value: orders.filter((o) => o.status === "Delivered").length,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
  ];

  const changeFilter = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / ORDERS
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Orders Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage, track and monitor all customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert("Connect report export with the backend API.")}
          className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <Download size={17} />
          Export Orders
        </button>
      </div>

      {/* Demo Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Preview data:</strong> Orders shown here are sample records.
        Live orders will be loaded through the orders API.
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <SummaryCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Orders Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Table Header */}
        <div className="border-b border-gray-100 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                All Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {filteredOrders.length} orders found
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search order or customer..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  changeFilter("All");
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                <SlidersHorizontal size={17} />
                Reset
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => changeFilter(filter)}
                className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition ${activeFilter === filter
                    ? "bg-red-600 text-white"
                    : "bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-red-600"
                  }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Order ID</th>
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Items</th>
                <th className="px-5 py-4 font-semibold">Amount</th>
                <th className="px-5 py-4 font-semibold">Payment</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {paginatedOrders.map((order) => (
                <tr
                  key={order.id}
                  className="transition hover:bg-gray-50"
                >
                  <td className="px-5 py-4 text-sm font-bold text-red-600">
                    #{order.id}
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900">
                      {order.customer}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {order.email}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {order.date}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {order.items} items
                  </td>

                  <td className="px-5 py-4 text-sm font-bold text-gray-900">
                    ₹{order.amount.toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${paymentStyles[order.payment]}`}
                    >
                      {order.payment}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      aria-label={`View order ${order.id}`}
                      className="inline-flex rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Eye size={18} />
                    </Link>
                  </td>
                </tr>
              ))}

              {paginatedOrders.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center">
                    <ShoppingBag
                      size={32}
                      className="mx-auto mb-3 text-gray-300"
                    />
                    <p className="font-semibold text-gray-700">
                      No orders found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try changing your search or filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            Showing{" "}
            {filteredOrders.length === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}{" "}
            to {Math.min(currentPage * pageSize, filteredOrders.length)} of{" "}
            {filteredOrders.length} orders
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-3 text-sm font-semibold text-gray-700">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-red-600">
                  ORDER DETAILS
                </p>
                <h2 className="mt-1 text-xl font-bold text-gray-900">
                  #{selectedOrder.id}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <XCircle size={22} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {[
                ["Customer", selectedOrder.customer],
                ["Email", selectedOrder.email],
                ["Order Date", selectedOrder.date],
                ["Items", `${selectedOrder.items} items`],
                [
                  "Total Amount",
                  `₹${selectedOrder.amount.toLocaleString("en-IN")}`,
                ],
                ["Payment Status", selectedOrder.payment],
                ["Order Status", selectedOrder.status],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-gray-100 pb-3"
                >
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className="text-right text-sm font-semibold text-gray-900">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="mt-6 w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
