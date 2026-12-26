
"use client";

import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  ShoppingBag,
  Users,
  Store,
  Download,
  CalendarDays,
  Package,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
} from "lucide-react";

const revenueData = {
  "7 Days": [
    { label: "Mon", revenue: 12500, orders: 18 },
    { label: "Tue", revenue: 15800, orders: 24 },
    { label: "Wed", revenue: 11200, orders: 16 },
    { label: "Thu", revenue: 18900, orders: 29 },
    { label: "Fri", revenue: 16500, orders: 25 },
    { label: "Sat", revenue: 22000, orders: 34 },
    { label: "Sun", revenue: 19800, orders: 30 },
  ],
  "30 Days": [
    { label: "Week 1", revenue: 85000, orders: 120 },
    { label: "Week 2", revenue: 105000, orders: 145 },
    { label: "Week 3", revenue: 92000, orders: 132 },
    { label: "Week 4", revenue: 125000, orders: 178 },
  ],
  "12 Months": [
    { label: "Jan", revenue: 65000, orders: 95 },
    { label: "Feb", revenue: 78000, orders: 112 },
    { label: "Mar", revenue: 92000, orders: 130 },
    { label: "Apr", revenue: 85000, orders: 118 },
    { label: "May", revenue: 110000, orders: 152 },
    { label: "Jun", revenue: 125000, orders: 175 },
    { label: "Jul", revenue: 118000, orders: 165 },
    { label: "Aug", revenue: 145000, orders: 190 },
    { label: "Sep", revenue: 132000, orders: 180 },
    { label: "Oct", revenue: 160000, orders: 215 },
    { label: "Nov", revenue: 175000, orders: 230 },
    { label: "Dec", revenue: 195000, orders: 260 },
  ],
};

const topProducts = [
  { name: "Premium Oversized T-Shirt", category: "Clothing", sales: 425, revenue: 382075 },
  { name: "Wireless Headphones", category: "Electronics", sales: 310, revenue: 774690 },
  { name: "Classic Cotton Shirt", category: "Clothing", sales: 285, revenue: 370215 },
  { name: "Everyday Sneakers", category: "Footwear", sales: 210, revenue: 419790 },
  { name: "Smart Fitness Watch", category: "Electronics", sales: 175, revenue: 612325 },
];

const categoryData = [
  { name: "Clothing", value: 42, color: "bg-red-500" },
  { name: "Electronics", value: 28, color: "bg-orange-400" },
  { name: "Footwear", value: 18, color: "bg-pink-400" },
  { name: "Home & Living", value: 12, color: "bg-gray-400" },
];

const vendors = [
  { name: "Urban Threads", revenue: 485000, orders: 842 },
  { name: "Tech Zone", revenue: 375000, orders: 625 },
  { name: "Style Avenue", revenue: 245000, orders: 425 },
  { name: "Home Essentials", revenue: 185000, orders: 310 },
];

const formatCurrency = (value) =>
  `₹${value.toLocaleString("en-IN")}`;

function MetricCard({ title, value, change, icon: Icon, color, positive = true }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-bold text-gray-900">{value}</h2>

      <div className="mt-2 flex items-center gap-1">
        {positive ? (
          <ArrowUpRight size={15} className="text-green-600" />
        ) : (
          <ArrowDownRight size={15} className="text-red-600" />
        )}
        <span className={`text-xs font-semibold ${positive ? "text-green-600" : "text-red-600"}`}>
          {change}
        </span>
        <span className="text-xs text-gray-400">vs previous period</span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState("30 Days");

  const currentData = revenueData[period];
  const maxRevenue = Math.max(...currentData.map((item) => item.revenue));

  const totalRevenue = currentData.reduce(
    (sum, item) => sum + item.revenue,
    0
  );

  const totalOrders = currentData.reduce(
    (sum, item) => sum + item.orders,
    0
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Analytics Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track marketplace growth, revenue and business performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5">
            <CalendarDays size={17} className="text-gray-400" />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="bg-transparent text-sm text-gray-600 outline-none"
            >
              <option>7 Days</option>
              <option>30 Days</option>
              <option>12 Months</option>
            </select>
          </div>

          <button className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700">
            <Download size={17} />
            Export Report
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={formatCurrency(1248500)}
          change="+12.8%"
          icon={IndianRupee}
          color="bg-red-50 text-red-600"
        />
        <MetricCard
          title="Total Orders"
          value="2,450"
          change="+8.4%"
          icon={ShoppingBag}
          color="bg-orange-50 text-orange-600"
        />
        <MetricCard
          title="Total Customers"
          value="8,420"
          change="+15.2%"
          icon={Users}
          color="bg-green-50 text-green-600"
        />
        <MetricCard
          title="Active Vendors"
          value="128"
          change="+6.5%"
          icon={Store}
          color="bg-purple-50 text-purple-600"
        />
      </div>

      {/* Revenue Chart */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Revenue Overview
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Marketplace revenue performance
            </p>
          </div>

          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
            {formatCurrency(totalRevenue)}
          </div>
        </div>

        <div className="mt-8 flex h-64 items-end gap-2 sm:gap-4">
          {currentData.map((item) => {
            const height = (item.revenue / maxRevenue) * 100;

            return (
              <div
                key={item.label}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <div className="relative flex h-full w-full items-end justify-center">
                  <div
                    title={`${item.label}: ${formatCurrency(item.revenue)}`}
                    style={{ height: `${height}%` }}
                    className="w-full max-w-12 rounded-t-lg bg-red-500 transition-all duration-300 hover:bg-red-700"
                  />
                  <div className="pointer-events-none absolute -top-7 hidden rounded bg-gray-900 px-2 py-1 text-xs text-white group-hover:block">
                    {formatCurrency(item.revenue)}
                  </div>
                </div>

                <span className="text-xs text-gray-500">{item.label}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
          <p className="text-xs text-gray-400">
            {totalOrders.toLocaleString("en-IN")} orders in selected sample period
          </p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-500" />
            Revenue
          </div>
        </div>
      </div>

      {/* Category and Order Analytics */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            Sales by Category
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Category-wise sales distribution
          </p>

          <div className="mt-7 space-y-5">
            {categoryData.map((category) => (
              <div key={category.name}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    {category.name}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {category.value}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    style={{ width: `${category.value}%` }}
                    className={`h-full rounded-full ${category.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Orders */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            Orders Overview
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Order status distribution
          </p>

          <div className="mt-7 space-y-5">
            {[
              { label: "Delivered", value: 1450, color: "bg-green-500" },
              { label: "Processing", value: 520, color: "bg-orange-400" },
              { label: "Shipped", value: 350, color: "bg-blue-500" },
              { label: "Cancelled", value: 130, color: "bg-red-500" },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    {item.label}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {item.value.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    style={{ width: `${(item.value / 2450) * 100}%` }}
                    className={`h-full rounded-full ${item.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Top Selling Products
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Best performing products across the marketplace
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500">
                <th className="px-6 py-4 font-medium">Product</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Units Sold</th>
                <th className="px-6 py-4 font-medium">Revenue</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {topProducts.map((product, index) => (
                <tr key={product.name} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-sm font-bold text-red-600">
                        {index + 1}
                      </span>
                      <span className="text-sm font-semibold text-gray-800">
                        {product.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {product.category}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {product.sales}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                    {formatCurrency(product.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Vendors */}
      <div className="rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Top Performing Vendors
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Vendors ranked by revenue
          </p>
        </div>

        <div className="divide-y divide-gray-100">
          {vendors.map((vendor, index) => (
            <div
              key={vendor.name}
              className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-sm font-bold text-red-600">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {vendor.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {vendor.orders} orders
                  </p>
                </div>
              </div>

              <p className="text-sm font-bold text-gray-900">
                {formatCurrency(vendor.revenue)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Notice */}
      <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
        <p className="text-sm font-semibold text-orange-800">
          Demo Analytics
        </p>
        <p className="mt-1 text-xs leading-5 text-orange-700">
          All figures and charts currently use sample data. The date selector
          changes the illustrative revenue chart only. Connect backend
          analytics APIs to display actual marketplace performance.
        </p>
      </div>
    </div>
  );
}
