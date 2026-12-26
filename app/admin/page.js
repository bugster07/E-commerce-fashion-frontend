
"use client";

import { useState } from "react";
import {
  IndianRupee,
  ShoppingBag,
  Store,
  Users,
  ArrowUpRight,
  MoreHorizontal,
  TrendingUp,
  Package,
} from "lucide-react";

import StatsCard from "../../components/admin/StatsCard";

const orders = [
  { id: "#ORD-2041", customer: "Aarav Sharma", vendor: "Urban Threads", amount: "₹2,499", status: "Delivered" },
  { id: "#ORD-2040", customer: "Priya Verma", vendor: "Style Avenue", amount: "₹1,899", status: "Processing" },
  { id: "#ORD-2039", customer: "Rahul Singh", vendor: "Fashion Hub", amount: "₹3,200", status: "Pending" },
  { id: "#ORD-2038", customer: "Ananya Gupta", vendor: "Urban Threads", amount: "₹999", status: "Delivered" },
];

const vendors = [
  { name: "Urban Threads", category: "Fashion & Apparel", initials: "UT", date: "Today", status: "Pending" },
  { name: "Style Avenue", category: "Women's Fashion", initials: "SA", date: "Yesterday", status: "Pending" },
  { name: "Tech Zone", category: "Electronics", initials: "TZ", date: "Yesterday", status: "Pending" },
];

const products = [
  { name: "Oversized Cotton T-Shirt", vendor: "Urban Threads", sales: 248, price: "₹799" },
  { name: "Classic Sneakers", vendor: "Style Avenue", sales: 186, price: "₹1,499" },
  { name: "Premium Denim Jacket", vendor: "Fashion Hub", sales: 142, price: "₹2,299" },
];

const chartData = [
  { day: "Mon", value: 42 },
  { day: "Tue", value: 65 },
  { day: "Wed", value: 48 },
  { day: "Thu", value: 80 },
  { day: "Fri", value: 58 },
  { day: "Sat", value: 92 },
  { day: "Sun", value: 72 },
];

const statusStyles = {
  Delivered: "bg-green-50 text-green-700",
  Processing: "bg-purple-50 text-purple-700",
  Pending: "bg-orange-50 text-orange-700",
};

export default function AdminDashboard() {
  const [period, setPeriod] = useState("Weekly");

  return (
    <div className="space-y-7">

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard Overview
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Here's what's happening with your marketplace.
          </p>
        </div>

        <button className="px-4 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition">
          + Generate Report
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatsCard
          title="Total Revenue"
          value="₹12,48,500"
          change="12.8%"
          description="vs last month"
          icon={IndianRupee}
        />

        <StatsCard
          title="Total Orders"
          value="2,450"
          change="8.2%"
          description="vs last month"
          icon={ShoppingBag}
        />

        <StatsCard
          title="Total Vendors"
          value="128"
          change="5.4%"
          description="vs last month"
          icon={Store}
        />

        <StatsCard
          title="Total Customers"
          value="8,420"
          change="14.6%"
          description="vs last month"
          icon={Users}
        />
      </div>

      {/* Revenue Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        <div className="xl:col-span-2 bg-white border border-gray-100 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Revenue Analytics
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Marketplace revenue overview
              </p>
            </div>

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 outline-none focus:border-red-400"
            >
              <option>Weekly</option>
              <option>Monthly</option>
              <option>Yearly</option>
            </select>
          </div>

          <div className="mt-7">
            <div className="flex items-end gap-2">
              <h3 className="text-3xl font-bold text-gray-900">
                ₹4,85,200
              </h3>

              <span className="text-xs text-green-600 font-medium mb-1">
                <ArrowUpRight size={14} className="inline" /> 12.8%
              </span>
            </div>

            <p className="text-xs text-gray-400 mt-1">
              Total platform sales
            </p>
          </div>

          <div className="h-52 mt-8 flex items-end justify-between gap-3 border-b border-gray-100">
            {chartData.map((item) => (
              <div
                key={item.day}
                className="flex-1 flex flex-col items-center gap-3 h-full justify-end"
              >
                <div
                  className="w-full max-w-12 bg-red-500 hover:bg-red-700 rounded-t-lg transition-all"
                  style={{ height: `${item.value}%` }}
                />

                <span className="text-xs text-gray-400 -mb-6">
                  {item.day}
                </span>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-400 mt-10">
            Illustrative weekly data · Replace with API data
          </p>
        </div>

        {/* Platform Overview */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Platform Overview
          </h2>

          <p className="text-sm text-gray-400 mt-1">
            Marketplace activity
          </p>

          <div className="mt-7 space-y-6">

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Active Vendors</span>
                <span className="font-semibold text-gray-800">98 / 128</span>
              </div>

              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 rounded-full"
                  style={{ width: "76%" }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Active Products</span>
                <span className="font-semibold text-gray-800">1,840</span>
              </div>

              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-400 rounded-full"
                  style={{ width: "85%" }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Completed Orders</span>
                <span className="font-semibold text-gray-800">1,960</span>
              </div>

              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full"
                  style={{ width: "80%" }}
                />
              </div>
            </div>

          </div>

          <div className="mt-9 p-4 bg-red-50 rounded-xl">
            <div className="flex items-center gap-2 text-red-700">
              <TrendingUp size={18} />
              <span className="font-semibold text-sm">
                Marketplace Growth
              </span>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Your marketplace is showing positive growth this month.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="p-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Orders
            </h2>

            <p className="text-sm text-gray-400 mt-1">
              Latest marketplace transactions
            </p>
          </div>

          <button className="text-sm text-red-600 font-medium hover:text-red-700">
            View All
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[650px]">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-6 py-4 font-medium">Order ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Vendor</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 text-sm font-medium text-red-600">
                    {order.id}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-700">
                    {order.customer}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-500">
                    {order.vendor}
                  </td>

                  <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                    {order.amount}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyles[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <button className="text-gray-400 hover:text-red-600 transition">
                      <MoreHorizontal size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vendor Applications and Top Products */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {/* Vendor Applications */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Vendor Applications
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                New vendor registration requests
              </p>
            </div>

            <span className="bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-xs font-semibold">
              3 Pending
            </span>
          </div>

          <div className="space-y-5">
            {vendors.map((vendor) => (
              <div
                key={vendor.name}
                className="flex items-center gap-3"
              >
                <div className="w-11 h-11 bg-red-50 text-red-600 rounded-xl flex items-center justify-center font-semibold text-sm">
                  {vendor.initials}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800">
                    {vendor.name}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {vendor.category}
                  </p>
                </div>

                <button className="text-xs font-semibold text-red-600 hover:text-red-800">
                  Review
                </button>
              </div>
            ))}
          </div>

          <button className="w-full mt-6 py-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition">
            View All Applications
          </button>
        </div>

        {/* Top Selling Products */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Top Selling Products
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                Best performing products
              </p>
            </div>

            <Package size={20} className="text-gray-400" />
          </div>

          <div className="space-y-5">
            {products.map((product, index) => (
              <div
                key={product.name}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-sm font-bold text-red-600">
                  {index + 1}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">
                    {product.name}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {product.vendor}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-800">
                    {product.price}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">
                    {product.sales} sales
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button className="w-full mt-6 py-3 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition">
            View All Products
          </button>
        </div>

      </div>
    </div>
  );
}
