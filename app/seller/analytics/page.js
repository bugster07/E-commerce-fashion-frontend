"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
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

const periods = {
  Weekly: ["this_week", "daily"],
  Monthly: ["this_month", "weekly"],
  Yearly: ["this_year", "monthly"],
};

const statusColors = {
  DELIVERED: "bg-green-500",
  PROCESSING: "bg-blue-500",
  CONFIRMED: "bg-sky-500",
  PACKED: "bg-indigo-500",
  SHIPPED: "bg-violet-500",
  PENDING: "bg-amber-500",
  CANCELLED: "bg-red-500",
  EXPIRED: "bg-gray-400",
};

const changeText = (c) =>
  c?.percentage != null
    ? `${Number(c.percentage) > 0 ? "+" : ""}${c.percentage}%`
    : "—";

function MetricCard({ title, value, change, icon: Icon, color, prefix = "" }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${color}`}><Icon size={19} /></div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-gray-900">{prefix}{value}</h3>
      <div className="mt-2 flex items-center gap-1 text-xs font-medium text-green-600">
        {String(change).startsWith("-") ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
        {change} vs previous period
      </div>
    </div>
  );
}

export default function SellerAnalyticsPage() {
  const [period, setPeriod] = useState("Monthly");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const [range, interval] = periods[period];
    const base = `period=${range}&currency=INR`;
    setReport(null);
    setError("");

    Promise.all([
      apiRequest(`vendor/analytics/summary/?${base}`),
      apiRequest(`vendor/analytics/sales/?${base}&interval=${interval}`),
      apiRequest(`vendor/analytics/top-products/?${base}&page_size=4`),
    ])
      .then(([summary, sales, top]) => active && setReport({ summary, sales, top }))
      .catch((err) => active && setError(err.message));

    return () => {
      active = false;
    };
  }, [period]);

  const current = report?.summary.current;
  const comparison = report?.summary.comparison;
  const money = current?.sales.find((s) => s.currency === "INR");
  const data = {
    revenue: Number(money?.gross_sales || 0),
    orders: money?.orders || 0,
    customers: current?.customers || 0,
    chart: (report?.sales.points || []).map((p) => ({
      label: new Date(p.period_start).toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        ...(period === "Yearly"
          ? { month: "short" }
          : { day: "numeric", month: "short" }),
      }),
      revenue: Number(p.gross_sales),
      orders: p.orders,
    })),
  };
  const topProducts = report?.top.results || [];
  const maxRevenue = Math.max(1, ...data.chart.map((item) => item.revenue));
  const totalChartRevenue = data.chart.reduce((sum, i) => sum + i.revenue, 0);
  const orderBreakdown = Object.entries(current?.operations.status_counts || {}).map(
    ([key, value]) => ({
      label: key.charAt(0) + key.slice(1).toLowerCase(),
      value,
      color: statusColors[key] || "bg-gray-400",
    })
  );
  const totalBreakdown = Math.max(1, orderBreakdown.reduce((sum, i) => sum + i.value, 0));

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

      {(error || !report) && (
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600">
          {error || "Loading analytics..."}
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total Revenue" value={data.revenue.toLocaleString("en-IN")} prefix="₹" change={changeText(comparison?.gross_sales.find((s) => s.currency === "INR"))} icon={IndianRupee} color="bg-red-50 text-red-600" />
        <MetricCard title="Total Orders" value={data.orders.toLocaleString("en-IN")} change={changeText(comparison?.qualifying_orders)} icon={ShoppingBag} color="bg-blue-50 text-blue-600" />
        <MetricCard title="Customers" value={data.customers.toLocaleString("en-IN")} change={changeText(comparison?.customers)} icon={Users} color="bg-green-50 text-green-600" />
        <MetricCard title="Conversion Rate" value="Unavailable" change="—" icon={TrendingUp} color="bg-amber-50 text-amber-600" />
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
              <div key={`${product.offer_id}-${product.currency}`} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-bold text-gray-600">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-800">{product.product_name}</h3>
                      <p className="mt-1 text-xs text-gray-400">{product.seller_sku} · {product.quantity_sold} sold</p>
                    </div>
                  </div>
                  <p className="whitespace-nowrap text-sm font-bold text-gray-900">
                    ₹{Number(product.gross_sales).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <div style={{ width: `${(product.quantity_sold / Math.max(1, topProducts[0].quantity_sold)) * 100}%` }} className="h-full rounded-full bg-red-400" />
                </div>
                <p className="mt-1 text-xs text-gray-400">Orders: {product.orders}</p>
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