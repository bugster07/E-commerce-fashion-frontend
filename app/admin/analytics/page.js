"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  IndianRupee,
  ShoppingBag,
  Users,
  MousePointerClick,
  Download,
  CalendarDays,
  ArrowUpRight,
  RefreshCw,
  BarChart3,
  Package,
} from "lucide-react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

const ORDERS_API = "orders/admin/";
const PRODUCTS_API = "catalog/products/";
const PAGE_SIZE = 100;

const money = (value, currency = "INR") => {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  } catch {
    return `${currency} ${Number(value) || 0}`;
  }
};

const getData = (response) => response?.data ?? response;

const getList = (response) => {
  const data = getData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;

  return [];
};

const getCount = (response) => {
  const data = getData(response);
  const count = Number(data?.count);

  return Number.isFinite(count) ? count : null;
};

const getError = (error) =>
  error?.detail ||
  error?.message ||
  error?.error ||
  "Unable to load analytics data.";

const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const downloadCSV = (orders) => {
  if (!orders.length) return;

  const headers = [
    "Order Number",
    "Order Date",
    "Status",
    "Payment Status",
    "Customer Email",
    "Order Value",
    "Currency",
  ];

  const rows = orders.map((order) => [
    order.order_number,
    order.placed_at,
    order.status,
    order.payment_status,
    order.customer_email,
    order.grand_total,
    order.currency,
  ]);

  const escapeCSV = (value) =>
    `"${String(value ?? "").replaceAll('"', '""')}"`;

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "styla-analytics-orders.csv";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
};

function EmptyAnalytics({
  icon: Icon = BarChart3,
  title,
  description,
}) {
  return (
    <div className="flex min-h-[190px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50 px-5 text-center">
      <div className="rounded-xl bg-white p-3 text-gray-400 shadow-sm">
        <Icon size={23} />
      </div>

      <h3 className="mt-3 text-sm font-semibold text-gray-700">
        {title}
      </h3>

      <p className="mt-1 max-w-sm text-xs leading-5 text-gray-500">
        {description}
      </p>
    </div>
  );
}

export default function AnalyticsPage() {
  const [orders, setOrders] = useState([]);
  const [productCount, setProductCount] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [productError, setProductError] = useState("");

  const [period, setPeriod] = useState("year");
  const [loadedCount, setLoadedCount] = useState(0);
  const [totalAvailableOrders, setTotalAvailableOrders] = useState(null);

  const fetchAllOrders = async (dateFrom, dateTo) => {
    const firstQuery = new URLSearchParams({
      page: "1",
      page_size: String(PAGE_SIZE),
      date_from: dateFrom,
      date_to: dateTo,
      ordering: "-placed_at",
    });

    const firstResponse = await apiRequest(
      `${ORDERS_API}?${firstQuery.toString()}`,
      {
        method: "GET",
        authenticated: true,
      }
    );

    const firstOrders = getList(firstResponse);
    const totalCount = getCount(firstResponse);

    if (totalCount === null || firstOrders.length === 0) {
      return {
        orders: firstOrders,
        totalCount: totalCount ?? firstOrders.length,
      };
    }

    const totalPages = Math.ceil(totalCount / PAGE_SIZE);

    if (totalPages <= 1) {
      return {
        orders: firstOrders,
        totalCount,
      };
    }

    const remainingRequests = [];

    for (let page = 2; page <= totalPages; page += 1) {
      const query = new URLSearchParams({
        page: String(page),
        page_size: String(PAGE_SIZE),
        date_from: dateFrom,
        date_to: dateTo,
        ordering: "-placed_at",
      });

      remainingRequests.push(
        apiRequest(`${ORDERS_API}?${query.toString()}`, {
          method: "GET",
          authenticated: true,
        })
      );
    }

    const remainingResponses = await Promise.all(remainingRequests);

    const remainingOrders = remainingResponses.flatMap((response) =>
      getList(response)
    );

    return {
      orders: [...firstOrders, ...remainingOrders],
      totalCount,
    };
  };

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");
    setProductError("");

    try {
      const now = new Date();

      let dateFrom;
      let dateTo;

      if (period === "year") {
        const year = now.getFullYear();

        dateFrom = `${year}-01-01`;
        dateTo = `${year}-12-31`;
      } else {
        const start = new Date(now);
        start.setDate(start.getDate() - 29);

        dateFrom = getLocalDateString(start);
        dateTo = getLocalDateString(now);
      }

      const ordersPromise = fetchAllOrders(dateFrom, dateTo);

      const productsPromise = apiRequest(
        `${PRODUCTS_API}?page_size=1`,
        {
          method: "GET",
          authenticated: true,
        }
      );

      const [ordersResult, productsResult] = await Promise.allSettled([
        ordersPromise,
        productsPromise,
      ]);

      if (ordersResult.status === "fulfilled") {
        const result = ordersResult.value;

        setOrders(result.orders);
        setLoadedCount(result.orders.length);
        setTotalAvailableOrders(result.totalCount);
      } else {
        throw ordersResult.reason;
      }

      if (productsResult.status === "fulfilled") {
        const total = getCount(productsResult.value);

        setProductCount(total);
        setProductError(
          total === null
            ? "Product count is not available in the API response."
            : ""
        );
      } else {
        setProductCount(null);
        setProductError(getError(productsResult.reason));
      }
    } catch (err) {
      setError(getError(err));
      setOrders([]);
      setLoadedCount(0);
      setTotalAvailableOrders(null);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const analytics = useMemo(() => {
    const validOrders = orders.filter(
      (order) =>
        !["CANCELLED", "EXPIRED"].includes(
          String(order.status || "").toUpperCase()
        )
    );

    // INR headline only. Never combine values from different currencies.
    const inrOrders = validOrders.filter(
      (order) =>
        String(order.currency || "").toUpperCase() === "INR"
    );

    const totalOrderValue = inrOrders.reduce(
      (sum, order) => sum + Number(order.grand_total || 0),
      0
    );

    const customers = new Set(
      orders
        .map((order) => order.customer_id ?? order.customer_email)
        .filter(Boolean)
    );

    let chartData = [];

    if (period === "year") {
      chartData = Array.from({ length: 12 }, (_, index) => {
        const date = new Date(new Date().getFullYear(), index, 1);

        const monthOrders = orders.filter((order) => {
          if (!order.placed_at) return false;

          const orderDate = new Date(order.placed_at);

          return (
            !Number.isNaN(orderDate.getTime()) &&
            orderDate.getFullYear() === date.getFullYear() &&
            orderDate.getMonth() === date.getMonth()
          );
        });

        const monthValue = monthOrders
          .filter(
            (order) =>
              String(order.currency || "").toUpperCase() === "INR" &&
              !["CANCELLED", "EXPIRED"].includes(
                String(order.status || "").toUpperCase()
              )
          )
          .reduce(
            (sum, order) => sum + Number(order.grand_total || 0),
            0
          );

        return {
          label: date.toLocaleDateString("en-IN", {
            month: "short",
          }),
          orders: monthOrders.length,
          value: monthValue,
        };
      });
    } else {
      const today = new Date();

      chartData = Array.from({ length: 30 }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() - (29 - index));

        const dayOrders = orders.filter((order) => {
          if (!order.placed_at) return false;

          const orderDate = new Date(order.placed_at);

          return (
            !Number.isNaN(orderDate.getTime()) &&
            getLocalDateString(orderDate) === getLocalDateString(date)
          );
        });

        const dayValue = dayOrders
          .filter(
            (order) =>
              String(order.currency || "").toUpperCase() === "INR" &&
              !["CANCELLED", "EXPIRED"].includes(
                String(order.status || "").toUpperCase()
              )
          )
          .reduce(
            (sum, order) => sum + Number(order.grand_total || 0),
            0
          );

        return {
          label: date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
          }),
          orders: dayOrders.length,
          value: dayValue,
        };
      });
    }

    return {
      totalOrderValue,
      orderCount: orders.length,
      customerCount: customers.size,
      chartData,
    };
  }, [orders, period]);

  const maxValue = Math.max(
    ...analytics.chartData.map((item) => item.value),
    1
  );

  const maxOrders = Math.max(
    ...analytics.chartData.map((item) => item.orders),
    1
  );

  const metrics = [
    {
      title: "Total Order Value",
      value: money(analytics.totalOrderValue),
      subtitle:
        "INR orders only; excludes cancelled and expired orders",
      icon: IndianRupee,
    },
    {
      title: "Total Orders",
      value: analytics.orderCount.toLocaleString("en-IN"),
      subtitle: "Orders returned for the selected period",
      icon: ShoppingBag,
    },
    {
      title: "Unique Customers",
      value: analytics.customerCount.toLocaleString("en-IN"),
      subtitle: "Based on returned order records",
      icon: Users,
    },
    {
      title: "Conversion Rate",
      value: "N/A",
      subtitle: "Visitor and conversion tracking API required",
      icon: MousePointerClick,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / ANALYTICS
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Analytics
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Order activity snapshot from the available admin order and
            catalog APIs. This is not a consolidated platform analytics feed.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <CalendarDays
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-4 text-sm font-medium text-gray-700 outline-none focus:border-red-400"
            >
              <option value="year">This Year</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => downloadCSV(orders)}
            disabled={!orders.length || loading}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export
          </button>

          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            aria-label="Refresh analytics"
            className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </div>
      </div>

      {/* API notice */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
        <strong>Live order data:</strong> Figures are calculated from the
        Admin Orders API. Orders are fetched using pagination with a
        maximum page size of 100. Figures represent the records returned
        for the selected period.
      </div>

      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={fetchAnalytics}
            className="text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {productError && (
        <div className="rounded-xl border border-orange-100 bg-orange-50 p-3 text-sm text-orange-700">
          Product count unavailable: {productError}
        </div>
      )}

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

              <h2 className="mt-4 break-words text-2xl font-bold text-gray-900">
                {loading ? "—" : metric.value}
              </h2>

              <p className="mt-3 text-xs text-gray-400">
                {metric.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Revenue and orders chart */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Revenue Performance
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {period === "year"
                ? "Monthly order value and order count"
                : "Daily order value and order count"}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              Order Value
            </span>

            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
              Orders
            </span>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 flex h-64 items-center justify-center text-sm text-gray-400">
            Loading chart...
          </div>
        ) : (
          <>
            <div
              className={`mt-8 flex h-64 items-end border-b border-gray-100 pb-2 ${
                period === "year" ? "gap-2 sm:gap-4" : "gap-1"
              }`}
            >
              {analytics.chartData.map((item, index) => (
                <div
                  key={`${item.label}-${index}`}
                  className="flex h-full min-w-0 flex-1 items-end justify-center gap-0.5"
                >
                  <div
                    title={`Order value: ${money(item.value)}`}
                    className="w-1/2 rounded-t-md bg-red-500 transition-all hover:bg-red-600"
                    style={{
                      height: `${(item.value / maxValue) * 100}%`,
                      minHeight: item.value ? "3px" : "0",
                    }}
                  />

                  <div
                    title={`Orders: ${item.orders}`}
                    className="w-1/2 rounded-t-md bg-gray-300 transition-all hover:bg-gray-400"
                    style={{
                      height: `${(item.orders / maxOrders) * 100}%`,
                      minHeight: item.orders ? "3px" : "0",
                    }}
                  />
                </div>
              ))}
            </div>

            <div
              className={`mt-3 grid ${
                period === "year"
                  ? "grid-cols-12"
                  : "grid-cols-6 sm:grid-cols-10"
              } gap-1`}
            >
              {analytics.chartData.map((item, index) => {
                const showLabel =
                  period === "year" ||
                  index === 0 ||
                  index === 29 ||
                  index % 5 === 0;

                return (
                  <span
                    key={`${item.label}-${index}`}
                    className="text-center text-[10px] text-gray-400 sm:text-xs"
                  >
                    {showLabel ? item.label : ""}
                  </span>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Category and Traffic */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Sales by Category
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Category-wise sales and revenue contribution
          </p>

          <div className="mt-6">
            <EmptyAnalytics
              icon={Package}
              title="Category sales data unavailable"
              description="The current API does not provide category-wise order item quantities or revenue. A category sales analytics endpoint is required."
            />
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Traffic Sources
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Where platform visitors are coming from
          </p>

          <div className="mt-6">
            <EmptyAnalytics
              icon={MousePointerClick}
              title="Visitor tracking not connected"
              description="Traffic source and visitor analytics require an analytics tracking integration. No sample percentages are displayed."
            />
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

            <Link
              href="/admin/catalog/products"
              className="flex items-center gap-1 text-sm font-semibold text-red-600 hover:text-red-700"
            >
              View Products <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="px-5 pb-5 sm:px-6">
          <EmptyAnalytics
            icon={Package}
            title="Product sales ranking unavailable"
            description="The Products API does not expose units sold or product-wise revenue. An order-item aggregation endpoint is needed for accurate rankings."
          />
        </div>
      </section>

      {/* Footer info */}
      <p className="text-xs text-gray-400">
        {loading
          ? "Loading records..."
          : `Loaded ${loadedCount} orders${
              totalAvailableOrders !== null
                ? ` of ${totalAvailableOrders} matching records`
                : ""
            }${
              productCount !== null
                ? ` · ${productCount} products in catalog`
                : ""
            }. Export includes the currently loaded orders only.`}
      </p>
    </div>
  );
}