
"use client";

import {
  ShoppingBag,
  IndianRupee,
  Users,
  Package,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Download,
  CalendarDays,
  TrendingUp,
  AlertTriangle,
  Clock3,
  CheckCircle2,
  Truck,
  XCircle,
} from "lucide-react";

import StatsCard from "../../components/admin/StatsCard";

const revenueData = [
  { day: "Mon", value: 42 },
  { day: "Tue", value: 58 },
  { day: "Wed", value: 48 },
  { day: "Thu", value: 75 },
  { day: "Fri", value: 62 },
  { day: "Sat", value: 88 },
  { day: "Sun", value: 70 },
];

const orders = [
  {
    id: "#STY-1048",
    customer: "Aarav Sharma",
    product: "Oversized Cotton Tee",
    amount: "₹1,499",
    status: "Delivered",
  },
  {
    id: "#STY-1047",
    customer: "Priya Verma",
    product: "Classic Denim Jacket",
    amount: "₹2,899",
    status: "Processing",
  },
  {
    id: "#STY-1046",
    customer: "Rohan Singh",
    product: "Relaxed Fit Hoodie",
    amount: "₹1,999",
    status: "Shipped",
  },
  {
    id: "#STY-1045",
    customer: "Ananya Gupta",
    product: "Minimal White Sneakers",
    amount: "₹3,499",
    status: "Pending",
  },
];

const products = [
  { name: "Oversized Cotton Tee", category: "T-Shirts", sold: 248, stock: 82 },
  { name: "Classic Denim Jacket", category: "Jackets", sold: 186, stock: 34 },
  { name: "Relaxed Fit Hoodie", category: "Hoodies", sold: 154, stock: 12 },
];

const lowStock = [
  { name: "Relaxed Fit Hoodie", sku: "STY-HD-024", stock: 4 },
  { name: "Classic Denim Jacket", sku: "STY-JK-018", stock: 7 },
  { name: "Cargo Pants", sku: "STY-CP-032", stock: 9 },
];

const statusStyles = {
  Delivered: "bg-green-50 text-green-700",
  Processing: "bg-blue-50 text-blue-700",
  Shipped: "bg-purple-50 text-purple-700",
  Pending: "bg-amber-50 text-amber-700",
};

function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-red-600">
            SUPER ADMIN / OVERVIEW
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Welcome back! Here&apos;s what&apos;s happening with your store.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50">
            <CalendarDays size={17} />
            Last 7 days
          </button>

          <button className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700">
            <Download size={17} />
            Export Report
          </button>
        </div>
      </div>

      {/* Demo data notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
        <p className="text-sm text-amber-800">
          <span className="font-semibold">Preview data:</span> Dashboard values
          are currently sample data. They will be replaced with API data during
          frontend integration.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value="₹8,42,500"
          change="+12.8%"
          icon={IndianRupee}
          trend="up"
        />
        <StatsCard
          title="Total Orders"
          value="1,284"
          change="+8.2%"
          icon={ShoppingBag}
          trend="up"
        />
        <StatsCard
          title="Total Customers"
          value="3,842"
          change="+5.4%"
          icon={Users}
          trend="up"
        />
        <StatsCard
          title="Total Products"
          value="486"
          change="-2.1%"
          icon={Package}
          trend="down"
        />
      </div>

      {/* Revenue and Order status */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Revenue Chart */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <SectionHeading
            title="Revenue Overview"
            subtitle="Your revenue performance over the last 7 days"
            action={
              <button className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700">
                <MoreHorizontal size={21} />
              </button>
            }
          />

          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-3xl font-bold text-gray-900">₹2,48,650</h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-green-600">
                <TrendingUp size={15} />
                12.8% increase this week
              </p>
            </div>
            <span className="text-xs text-gray-400">Sample revenue data</span>
          </div>

          <div className="flex h-52 items-end gap-3 border-b border-gray-100 pb-2 sm:gap-5">
            {revenueData.map((item) => (
              <div
                key={item.day}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="flex h-full w-full items-end">
                  <div
                    className="w-full rounded-t-lg bg-red-500 transition-all duration-300 hover:bg-red-600"
                    style={{ height: `${item.value}%` }}
                    title={`${item.value}%`}
                  />
                </div>
                <span className="text-xs text-gray-400">{item.day}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Order Status */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <SectionHeading
            title="Order Overview"
            subtitle="Current order distribution"
          />

          <div className="flex flex-col items-center py-3">
            <div className="relative flex h-40 w-40 items-center justify-center rounded-full"
              style={{
                background:
                  "conic-gradient(#16a34a 0% 42%, #3b82f6 42% 68%, #f59e0b 68% 86%, #ef4444 86% 100%)",
              }}
            >
              <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                <span className="text-2xl font-bold text-gray-900">1,284</span>
                <span className="text-xs text-gray-400">Total Orders</span>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {[
              { label: "Delivered", count: 539, color: "bg-green-500" },
              { label: "Processing", count: 334, color: "bg-blue-500" },
              { label: "Pending", count: 218, color: "bg-amber-500" },
              { label: "Cancelled", count: 193, color: "bg-red-500" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2 text-gray-600">
                  <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                  {item.label}
                </div>
                <span className="font-semibold text-gray-900">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Orders */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="p-5">
          <SectionHeading
            title="Recent Orders"
            subtitle="A quick look at your latest transactions"
            action={
              <a
                href="/admin/orders"
                className="text-sm font-semibold text-red-600 hover:text-red-700"
              >
                View All →
              </a>
            }
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Order ID</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Product</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id} className="transition hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                    {order.id}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {order.customer}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {order.product}
                  </td>
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                    {order.amount}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Products and Low Stock */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Best Sellers */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <SectionHeading
            title="Top Selling Products"
            subtitle="Your most popular products"
            action={
              <a
                href="/admin/catalog/products"
                className="text-sm font-semibold text-red-600 hover:text-red-700"
              >
                View All →
              </a>
            }
          />

          <div className="space-y-5">
            {products.map((product, index) => (
              <div key={product.sku || product.name} className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-sm font-bold text-red-600">
                  0{index + 1}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {product.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {product.category}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900">
                    {product.sold}
                  </p>
                  <p className="text-xs text-gray-400">Sold</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Low Stock */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <SectionHeading
            title="Low Stock Alerts"
            subtitle="Products that need restocking"
            action={
              <a
                href="/admin/inventory/low-stock"
                className="text-sm font-semibold text-red-600 hover:text-red-700"
              >
                View All →
              </a>
            }
          />

          <div className="space-y-4">
            {lowStock.map((item) => (
              <div
                key={item.sku}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <Package size={19} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">{item.sku}</p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                  {item.stock} left
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Activity */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <SectionHeading
          title="Platform Activity"
          subtitle="Quick overview of recent platform events"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Orders Delivered",
              value: "539",
              icon: CheckCircle2,
              color: "text-green-600 bg-green-50",
            },
            {
              title: "Orders Processing",
              value: "334",
              icon: Clock3,
              color: "text-blue-600 bg-blue-50",
            },
            {
              title: "Orders Shipped",
              value: "218",
              icon: Truck,
              color: "text-purple-600 bg-purple-50",
            },
            {
              title: "Orders Cancelled",
              value: "193",
              icon: XCircle,
              color: "text-red-600 bg-red-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-xl bg-gray-50 p-4"
              >
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={20} />
                </div>
                <div>
                  <p className="text-xl font-bold text-gray-900">
                    {item.value}
                  </p>
                  <p className="text-xs text-gray-500">{item.title}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
