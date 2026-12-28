
"use client";

import { useMemo, useState } from "react";
import {
  TrendingUp,
  IndianRupee,
  ShoppingBag,
  Users,
  Package,
  ArrowUpRight,
  ArrowDownRight,
  CalendarDays,
  BarChart3,
} from "lucide-react";

const analyticsData = {
  Weekly: {
    revenue: 58400,
    orders: 48,
    customers: 36,
    conversion: 3.8,
    chart: [
      { label: "Mon", revenue: 6200, orders: 5 },
      { label: "Tue", revenue: 7800, orders: 7 },
      { label: "Wed", revenue: 5400, orders: 4 },
      { label: "Thu", revenue: 9200, orders: 8 },
      { label: "Fri", revenue: 8600, orders: 7 },
      { label: "Sat", revenue: 12400, orders: 10 },
      { label: "Sun", revenue: 8800, orders: 7 },
    ],
  },
  Monthly: {
    revenue: 245800,
    orders: 248,
    customers: 186,
    conversion: 4.2,
    chart: [
      { label: "Week 1", revenue: 42000, orders: 42 },
      { label: "Week 2", revenue: 56800, orders: 54 },
      { label: "Week 3", revenue: 62400, orders: 65 },
      { label: "Week 4", revenue: 84600, orders: 87 },
    ],
  },
  Yearly: {
    revenue: 2485600,
    orders: 2480,
    customers: 1842,
    conversion: 4.5,
    chart: [
      { label: "Jan", revenue: 120000, orders: 120 },
      { label: "Feb", revenue: 145000, orders: 140 },
      { label: "Mar", revenue: 165000, orders: 160 },
      { label: "Apr", revenue: 178000, orders: 175 },
      { label: "May", revenue: 195000, orders: 190 },
      { label: "Jun", revenue: 210000, orders: 205 },
      { label: "Jul", revenue: 225000, orders: 220 },
      { label: "Aug", revenue: 240000, orders: 235 },
      { label: "Sep", revenue: 215000, orders: 210 },
      { label: "Oct", revenue: 245000, orders: 240 },
      { label: "Nov", revenue: 270000, orders: 270 },
      { label: "Dec", revenue: 277600, orders: 315 },
    ],
  },
};

const topProducts = [
  { name: "Oversized Essential T-Shirt", category: "T-Shirts", sold: 342, revenue: 444558, stock: 48 },
  { name: "Premium Cotton Hoodie", category: "Hoodies", sold: 218, revenue: 435782, stock: 26 },
  { name: "Classic Relaxed Shirt", category: "Shirts", sold: 176, revenue: 211200, stock: 62 },
  { name: "Minimal Graphic Tee", category: "T-Shirts", sold: 154, revenue: 200046, stock: 18 },
];

function MetricCard({ title, value, change, icon: Icon, color, prefix = "" }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${color}`}><Icon size={19} /></div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-gray-900">{prefix}{value}</h3>
      <div className="mt-2 flex items-center gap-1 text-xs font-medium text-green-600">
        <ArrowUpRight size={14} />
        {change} vs previous period
      </div>
    </div>
  );
}

export default function SellerAnalyticsPage() {
  const [period, setPeriod] = useState("Monthly");
  const data = analyticsData[period];

  const maxRevenue = Math.max(...data.chart.map((item) => item.revenue));

  const totalChartRevenue = useMemo(
    () => data.chart.reduce((sum, item) => sum + item.revenue, 0),
    [data]
  );

  const orderBreakdown = [
    { label: "Delivered", value: 156, color: "bg-green-500" },
    { label: "Processing", value: 38, color: "bg-blue-500" },
    { label: "Shipped", value: 32, color: "bg-violet-500" },
    { label: "Pending", value: 14, color: "bg-amber-500" },
    { label: "Cancelled", value: 8, color: "bg-red-500" },
  ];

  const totalBreakdown = orderBreakdown.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your store performance and business growth.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3">
          <CalendarDays size={16} className="text-gray-400" />
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="bg-transparent py-2.5 text-sm font-medium text-gray-700 outline-none">
            <option value="Weekly">This Week</option>
            <option value="Monthly">This Month</option>
            <option value="Yearly">This Year</option>
          </select>
        </div>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Demo analytics: These figures are illustrative sample data, not actual store performance.
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Revenue" value={data.revenue.toLocaleString("en-IN")} prefix="₹" change="+18.6%" icon={IndianRupee} color="bg-red-50 text-red-600" />
        <MetricCard title="Total Orders" value={data.orders.toLocaleString("en-IN")} change="+12.4%" icon={ShoppingBag} color="bg-blue-50 text-blue-600" />
        <MetricCard title="Customers" value={data.customers.toLocaleString("en-IN")} change="+8.2%" icon={Users} color="bg-green-50 text-green-600" />
        <MetricCard title="Conversion Rate" value={`${data.conversion}%`} change="+0.6%" icon={TrendingUp} color="bg-amber-50 text-amber-600" />
      </div>

      {/* Sales Chart */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Revenue Overview</h2>
            <p className="mt-1 text-sm text-gray-500">Sales performance for the selected period.</p>
          </div>
          <div className="text-xl font-bold text-gray-900">
            ₹{totalChartRevenue.toLocaleString("en-IN")}
          </div>
        </div>

        <div className="mt-8 flex h-64 items-end gap-3 overflow-x-auto border-b border-gray-100 pb-2">
          {data.chart.map((item) => (
            <div key={item.label} className="group flex min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <div className="relative flex h-52 w-full items-end justify-center">
                <div
                  title={`₹${item.revenue.toLocaleString("en-IN")} • ${item.orders} orders`}
                  style={{ height: `${Math.max((item.revenue / maxRevenue) * 100, 5)}%` }}
                  className="w-full max-w-12 rounded-t-md bg-red-400 transition-all duration-300 group-hover:bg-red-600"
                />
              </div>
              <span className="whitespace-nowrap text-xs text-gray-500">{item.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-gray-400">Hover over a bar to see its revenue and order count.</p>
      </div>

      {/* Lower Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Order Breakdown */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-gray-900">Order Status Breakdown</h2>
          <p className="mt-1 text-sm text-gray-500">Overview of order fulfillment.</p>

          <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-gray-100">
            {orderBreakdown.map((item) => (
              <div
                key={item.label}
                title={`${item.label}: ${item.value}`}
                style={{ width: `${(item.value / totalBreakdown) * 100}%` }}
                className={item.color}
              />
            ))}
          </div>

          <div className="mt-6 space-y-4">
            {orderBreakdown.map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`h-3 w-3 rounded-full ${item.color}`} />
                  <span className="text-sm text-gray-600">{item.label}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-gray-900">{item.value}</span>
                  <span className="w-12 text-right text-xs text-gray-400">{Math.round((item.value / totalBreakdown) * 100)}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">Top Selling Products</h2>
              <p className="mt-1 text-sm text-gray-500">Best performing products.</p>
            </div>
            <Package size={20} className="text-red-500" />
          </div>

          <div className="mt-5 space-y-5">
            {topProducts.map((product, index) => (
              <div key={product.name} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-bold text-gray-600">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-800">{product.name}</h3>
                      <p className="mt-1 text-xs text-gray-400">{product.category} · {product.sold} sold</p>
                    </div>
                  </div>
                  <p className="whitespace-nowrap text-sm font-bold text-gray-900">
                    ₹{product.revenue.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <div style={{ width: `${(product.sold / topProducts[0].sold) * 100}%` }} className="h-full rounded-full bg-red-400" />
                </div>
                <p className="mt-1 text-xs text-gray-400">Stock available: {product.stock}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Extra Summary */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <BarChart3 size={19} className="text-red-500" />
          <h2 className="font-semibold text-gray-900">Performance Summary</h2>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Average Order Value</p>
            <p className="mt-2 text-xl font-bold text-gray-900">
              ₹{Math.round(data.revenue / Math.max(data.orders, 1)).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Orders per Customer</p>
            <p className="mt-2 text-xl font-bold text-gray-900">
              {(data.orders / Math.max(data.customers, 1)).toFixed(1)}
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Revenue per Customer</p>
            <p className="mt-2 text-xl font-bold text-gray-900">
              ₹{Math.round(data.revenue / Math.max(data.customers, 1)).toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
