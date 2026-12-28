
"use client";

import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  ShoppingBag,
  Users,
  MousePointerClick,
  Download,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

const monthlyRevenue = [
  { month: "Jan", revenue: 42, orders: 35 },
  { month: "Feb", revenue: 55, orders: 43 },
  { month: "Mar", revenue: 48, orders: 39 },
  { month: "Apr", revenue: 68, orders: 52 },
  { month: "May", revenue: 58, orders: 48 },
  { month: "Jun", revenue: 82, orders: 65 },
  { month: "Jul", revenue: 72, orders: 57 },
  { month: "Aug", revenue: 90, orders: 72 },
  { month: "Sep", revenue: 65, orders: 54 },
  { month: "Oct", revenue: 78, orders: 63 },
  { month: "Nov", revenue: 95, orders: 78 },
  { month: "Dec", revenue: 100, orders: 85 },
];

const categories = [
  { name: "T-Shirts", sales: 420, percentage: 85, revenue: "₹2,45,000" },
  { name: "Hoodies", sales: 310, percentage: 68, revenue: "₹1,82,000" },
  { name: "Jeans", sales: 245, percentage: 52, revenue: "₹1,45,000" },
  { name: "Jackets", sales: 180, percentage: 38, revenue: "₹98,000" },
  { name: "Accessories", sales: 120, percentage: 25, revenue: "₹56,000" },
];

const trafficSources = [
  { name: "Direct Traffic", percentage: 42, color: "bg-red-500" },
  { name: "Social Media", percentage: 28, color: "bg-blue-500" },
  { name: "Search Engines", percentage: 20, color: "bg-amber-500" },
  { name: "Referral", percentage: 10, color: "bg-purple-500" },
];

const products = [
  { name: "Oversized Cotton Tee", category: "T-Shirts", sold: 248, revenue: "₹3,72,000" },
  { name: "Classic Denim Jacket", category: "Jackets", sold: 186, revenue: "₹5,39,000" },
  { name: "Relaxed Fit Hoodie", category: "Hoodies", sold: 154, revenue: "₹3,07,000" },
  { name: "Straight Fit Jeans", category: "Jeans", sold: 132, revenue: "₹2,64,000" },
];

const metrics = [
  {
    title: "Total Revenue",
    value: "₹12,48,500",
    change: "+14.8%",
    positive: true,
    icon: IndianRupee,
  },
  {
    title: "Total Orders",
    value: "2,846",
    change: "+8.2%",
    positive: true,
    icon: ShoppingBag,
  },
  {
    title: "Active Customers",
    value: "1,842",
    change: "+12.5%",
    positive: true,
    icon: Users,
  },
  {
    title: "Conversion Rate",
    value: "3.82%",
    change: "-0.4%",
    positive: false,
    icon: MousePointerClick,
  },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / ANALYTICS
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Analytics
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Track your platform performance and business growth.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
            <CalendarDays size={17} />
            This Year
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
            <Download size={17} />
            Export
          </button>
        </div>
      </div>

      {/* Demo Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Demo analytics:</strong> All figures and charts on this page
        are sample values, not live platform data.
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {metric.title}
                </p>
                <div className="rounded-xl bg-red-50 p-3 text-red-600">
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-gray-900">
                {metric.value}
              </h2>

              <div
                className={`mt-3 flex items-center gap-1 text-xs font-semibold ${
                  metric.positive ? "text-green-600" : "text-red-600"
                }`}
              >
                {metric.positive ? (
                  <TrendingUp size={15} />
                ) : (
                  <TrendingDown size={15} />
                )}
                {metric.change}
                <span className="ml-1 font-normal text-gray-400">
                  vs previous period
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Revenue Performance
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Monthly revenue and order performance
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              Revenue
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
              Orders
            </span>
          </div>
        </div>

        <div className="mt-8 flex h-64 items-end gap-2 border-b border-gray-100 pb-2 sm:gap-4">
          {monthlyRevenue.map((item) => (
            <div
              key={item.month}
              className="flex h-full min-w-0 flex-1 items-end justify-center gap-1"
            >
              <div
                title={`Revenue: ${item.revenue}%`}
                className="w-1/2 rounded-t-md bg-red-500 transition-all hover:bg-red-600"
                style={{ height: `${item.revenue}%` }}
              />
              <div
                title={`Orders: ${item.orders}%`}
                className="w-1/2 rounded-t-md bg-gray-300 transition-all hover:bg-gray-400"
                style={{ height: `${item.orders}%` }}
              />
            </div>
          ))}
        </div>

        <div className="mt-3 flex justify-between gap-1">
          {monthlyRevenue.map((item) => (
            <span
              key={item.month}
              className="flex-1 text-center text-[10px] text-gray-400 sm:text-xs"
            >
              {item.month}
            </span>
          ))}
        </div>
      </section>

      {/* Category and Traffic */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Sales by Category
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Revenue contribution across categories
          </p>

          <div className="mt-6 space-y-5">
            {categories.map((category) => (
              <div key={category.name}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-700">
                    {category.name}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {category.revenue}
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-red-500"
                    style={{ width: `${category.percentage}%` }}
                  />
                </div>

                <p className="mt-1 text-xs text-gray-400">
                  {category.sales} items sold
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Traffic Sources
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Where your visitors are coming from
          </p>

          <div className="mt-7 flex h-4 overflow-hidden rounded-full">
            {trafficSources.map((source) => (
              <div
                key={source.name}
                className={source.color}
                style={{ width: `${source.percentage}%` }}
                title={`${source.name}: ${source.percentage}%`}
              />
            ))}
          </div>

          <div className="mt-8 space-y-5">
            {trafficSources.map((source) => (
              <div
                key={source.name}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-3 w-3 rounded-full ${source.color}`}
                  />
                  <span className="text-sm text-gray-600">
                    {source.name}
                  </span>
                </div>
                <span className="text-sm font-bold text-gray-900">
                  {source.percentage}%
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Top Products */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Top Performing Products
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Products generating the highest sales
              </p>
            </div>

            <a
              href="/admin/catalog/products"
              className="flex items-center gap-1 text-sm font-semibold text-red-600 hover:text-red-700"
            >
              View Products <ArrowUpRight size={16} />
            </a>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Product</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Units Sold</th>
                <th className="px-6 py-4 font-semibold">Revenue</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {products.map((product) => (
                <tr key={product.name} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                    {product.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {product.category}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {product.sold}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-gray-900">
                    {product.revenue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
