
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  IndianRupee,
  Users,
  Package,
  Download,
  CalendarDays,
  TrendingUp,
  AlertTriangle,
  Clock3,
  CheckCircle2,
  Truck,
  XCircle,
  RefreshCw,
} from "lucide-react";

import StatsCard from "../../components/admin/StatsCard";
import { apiRequest } from "../../lib/api";

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.data?.results)) return response.data.results;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getTotal = (response) => {
  if (typeof response?.count === "number") return response.count;
  if (typeof response?.data?.count === "number") return response.data.count;
  return getList(response).length;
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getOrderId = (order) =>
  order.order_number || order.order_id || order.id || "—";

const getCustomerName = (order) => {
  const customer = order.customer_detail || order.customer || {};

  if (typeof customer === "string") return customer;

  return (
    customer.name ||
    [customer.first_name, customer.last_name].filter(Boolean).join(" ") ||
    customer.email ||
    order.customer_name ||
    order.customer_email ||
    "—"
  );
};

const getOrderAmount = (order) =>
  order.grand_total ??
  order.total_amount ??
  order.total ??
  order.amount ??
  null;

const getOrderStatus = (order) =>
  order.status || order.order_status || "Unknown";

const getProductName = (product) =>
  product.name || product.title || "Untitled product";

const getCategoryName = (product) => {
  const category = product.category;

  if (typeof category === "string") return category;

  return category?.name || product.category_name || "Uncategorized";
};

const getInventoryProduct = (item) => {
  const product = item.product_detail || item.product || {};

  if (typeof product === "string") {
    return { name: item.product_name || "Product", sku: item.sku || "—" };
  }

  return {
    name: product.name || item.product_name || "Product",
    sku: product.sku || item.sku || "—",
  };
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

function StatusBadge({ status }) {
  const normalized = String(status || "").toLowerCase();

  const styles = {
    delivered: "bg-green-50 text-green-700",
    completed: "bg-green-50 text-green-700",
    processing: "bg-blue-50 text-blue-700",
    shipped: "bg-purple-50 text-purple-700",
    pending: "bg-amber-50 text-amber-700",
    confirmed: "bg-blue-50 text-blue-700",
    cancelled: "bg-red-50 text-red-700",
    refunded: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

function EmptyState({ message }) {
  return (
    <div className="py-10 text-center">
      <Package size={30} className="mx-auto text-gray-300" />
      <p className="mt-3 text-sm text-gray-500">{message}</p>
    </div>
  );
}

function UnavailableState({ message = "No API available for this data yet." }) {
  return (
    <div className="flex min-h-40 items-center justify-center rounded-xl border border-dashed border-gray-200 px-4 text-center">
      <p className="max-w-sm text-sm text-gray-400">{message}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  const [productCount, setProductCount] = useState(null);
  const [orderCount, setOrderCount] = useState(null);
  const [lowStockCount, setLowStockCount] = useState(null);

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({
    products: "",
    orders: "",
    inventory: "",
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);

    setErrors({
      products: "",
      orders: "",
      inventory: "",
    });

    const requests = await Promise.allSettled([
      apiRequest("catalog/products/?page_size=100", {
        authenticated: true,
      }),
      apiRequest("orders/admin/?page_size=100&ordering=-placed_at", {
        authenticated: true,
      }),
      apiRequest("inventory/low-stock/?page_size=100", {
        authenticated: true,
      }),
    ]);

    const [productResult, orderResult, inventoryResult] = requests;

    if (productResult.status === "fulfilled") {
      const response = productResult.value;
      setProducts(getList(response));
      setProductCount(getTotal(response));
    } else {
      setProducts([]);
      setProductCount(null);
      setErrors((previous) => ({
        ...previous,
        products: productResult.reason?.message || "Unable to load products.",
      }));
    }

    if (orderResult.status === "fulfilled") {
      const response = orderResult.value;
      setOrders(getList(response));
      setOrderCount(getTotal(response));
    } else {
      setOrders([]);
      setOrderCount(null);
      setErrors((previous) => ({
        ...previous,
        orders: orderResult.reason?.message || "Unable to load orders.",
      }));
    }

    if (inventoryResult.status === "fulfilled") {
      const response = inventoryResult.value;
      setLowStock(getList(response));
      setLowStockCount(getTotal(response));
    } else {
      setLowStock([]);
      setLowStockCount(null);
      setErrors((previous) => ({
        ...previous,
        inventory:
          inventoryResult.reason?.message ||
          "Unable to load low-stock inventory.",
      }));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const orderStatusSummary = useMemo(() => {
    const counts = {
      Delivered: 0,
      Processing: 0,
      Pending: 0,
      Cancelled: 0,
    };

    orders.forEach((order) => {
      const status = getOrderStatus(order).toLowerCase();

      if (["delivered", "completed"].includes(status)) {
        counts.Delivered += 1;
      } else if (["processing", "shipped", "confirmed"].includes(status)) {
        counts.Processing += 1;
      } else if (["pending", "created"].includes(status)) {
        counts.Pending += 1;
      } else if (["cancelled", "canceled"].includes(status)) {
        counts.Cancelled += 1;
      }
    });

    return counts;
  }, [orders]);

  const orderStatusTotal = Object.values(orderStatusSummary).reduce(
    (sum, value) => sum + value,
    0
  );

  const statusColors = {
    Delivered: "bg-green-500",
    Processing: "bg-blue-500",
    Pending: "bg-amber-500",
    Cancelled: "bg-red-500",
  };

  const exportReport = () => {
    const rows = [
      ["Order ID", "Customer", "Amount", "Status"],
      ...orders.map((order) => [
        getOrderId(order),
        getCustomerName(order),
        getOrderAmount(order) ?? "",
        getOrderStatus(order),
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "styla-admin-orders-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const orderStatusItems = [
    { label: "Delivered", count: orderStatusSummary.Delivered },
    { label: "Processing", count: orderStatusSummary.Processing },
    { label: "Pending", count: orderStatusSummary.Pending },
    { label: "Cancelled", count: orderStatusSummary.Cancelled },
  ];

  return (
    <div className="space-y-7">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-red-600">
            SUPER ADMIN / OVERVIEW
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Welcome back! Here&apos;s what&apos;s happening with your marketplace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600">
            <CalendarDays size={17} />
            Live overview
          </span>

          <button
            type="button"
            onClick={exportReport}
            disabled={!orders.length}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} />
            Export Orders
          </button>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            aria-label="Refresh dashboard"
            className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* API ERROR NOTICE */}
      {Object.values(errors).some(Boolean) && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
          <div className="text-sm text-amber-800">
            <p className="font-semibold">Some dashboard data could not load.</p>
            <p className="mt-1">
              Check the relevant API permissions or try refreshing the page.
            </p>
          </div>
        </div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value="—"
          description="Revenue analytics API not available"
          icon={IndianRupee}
        />

        <StatsCard
          title="Total Orders"
          value={loading ? "..." : orderCount ?? "—"}
          description={errors.orders || "Marketplace orders"}
          icon={ShoppingBag}
        />

        <StatsCard
          title="Total Customers"
          value="—"
          description="Customer statistics API not available"
          icon={Users}
        />

        <StatsCard
          title="Total Products"
          value={loading ? "..." : productCount ?? "—"}
          description={errors.products || "Marketplace catalogue"}
          icon={Package}
        />
      </div>

      {/* REVENUE AND ORDER STATUS */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* REVENUE CHART */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <SectionHeading
            title="Revenue Overview"
            subtitle="Revenue performance and trends"
          />

          <div className="mb-5">
            <h3 className="text-3xl font-bold text-gray-900">—</h3>
            <p className="mt-1 text-sm text-gray-400">
              Revenue reporting endpoint is not documented yet.
            </p>
          </div>

          <UnavailableState message="Revenue chart will appear when the revenue analytics API is provided." />
        </section>

        {/* ORDER STATUS */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <SectionHeading
            title="Order Overview"
            subtitle="Status distribution in the loaded order records"
          />

          <div className="flex flex-col items-center py-3">
            <div className="relative flex h-40 w-40 items-center justify-center rounded-full"
              style={{
                background:
                  orderStatusTotal > 0
                    ? `conic-gradient(
                        #16a34a 0% ${(orderStatusSummary.Delivered / orderStatusTotal) * 100}%,
                        #3b82f6 ${(orderStatusSummary.Delivered / orderStatusTotal) * 100}% ${((orderStatusSummary.Delivered + orderStatusSummary.Processing) / orderStatusTotal) * 100}%,
                        #f59e0b ${((orderStatusSummary.Delivered + orderStatusSummary.Processing) / orderStatusTotal) * 100}% ${((orderStatusSummary.Delivered + orderStatusSummary.Processing + orderStatusSummary.Pending) / orderStatusTotal) * 100}%,
                        #ef4444 ${((orderStatusSummary.Delivered + orderStatusSummary.Processing + orderStatusSummary.Pending) / orderStatusTotal) * 100}% 100%
                      )`
                    : "#f3f4f6",
              }}
            >
              <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                <span className="text-2xl font-bold text-gray-900">
                  {loading ? "..." : orderStatusTotal}
                </span>
                <span className="text-xs text-gray-400">Loaded orders</span>
              </div>
            </div>
          </div>

          {errors.orders ? (
            <p className="mt-3 text-center text-xs text-red-500">
              {errors.orders}
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {orderStatusItems.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2 text-gray-600">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${statusColors[item.label]}`}
                    />
                    {item.label}
                  </div>

                  <span className="font-semibold text-gray-900">
                    {loading ? "..." : item.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* RECENT ORDERS */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="p-5">
          <SectionHeading
            title="Recent Orders"
            subtitle="Latest marketplace transactions"
            action={
              <Link
                href="/admin/orders"
                className="text-sm font-semibold text-red-600 hover:text-red-700"
              >
                View All →
              </Link>
            }
          />
        </div>

        {errors.orders ? (
          <div className="px-5 pb-5">
            <EmptyState message={errors.orders} />
          </div>
        ) : loading ? (
          <div className="px-5 pb-5">
            <EmptyState message="Loading recent orders..." />
          </div>
        ) : orders.length === 0 ? (
          <div className="px-5 pb-5">
            <EmptyState message="No orders found." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Order ID</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {orders.slice(0, 5).map((order, index) => (
                  <tr
                    key={order.id || getOrderId(order) || index}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                      {getOrderId(order)}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {getCustomerName(order)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                      {getOrderAmount(order) !== null
                        ? formatCurrency(getOrderAmount(order))
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={getOrderStatus(order)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* PRODUCTS AND LOW STOCK */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* PRODUCT CATALOGUE */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <SectionHeading
            title="Product Catalogue"
            subtitle="Products available in the marketplace"
            action={
              <Link
                href="/admin/catalog/products"
                className="text-sm font-semibold text-red-600 hover:text-red-700"
              >
                View All →
              </Link>
            }
          />

          {errors.products ? (
            <EmptyState message={errors.products} />
          ) : loading ? (
            <EmptyState message="Loading products..." />
          ) : products.length === 0 ? (
            <EmptyState message="No products found." />
          ) : (
            <div className="space-y-5">
              {products.slice(0, 5).map((product, index) => (
                <div
                  key={product.id || index}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-sm font-bold text-red-600">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {getProductName(product)}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {getCategoryName(product)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      product.is_active === false
                        ? "bg-gray-100 text-gray-600"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {product.is_active === false ? "Inactive" : "Active"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* LOW STOCK */}
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <SectionHeading
            title="Low Stock Alerts"
            subtitle="Products that need restocking"
            action={
              <Link
                href="/admin/inventory/low-stock"
                className="text-sm font-semibold text-red-600 hover:text-red-700"
              >
                View All →
              </Link>
            }
          />

          {errors.inventory ? (
            <EmptyState message={errors.inventory} />
          ) : loading ? (
            <EmptyState message="Loading inventory..." />
          ) : lowStock.length === 0 ? (
            <EmptyState message="No low-stock products found." />
          ) : (
            <div className="space-y-4">
              {lowStock.slice(0, 5).map((item, index) => {
                const product = getInventoryProduct(item);
                const quantity =
                  item.available_quantity ??
                  item.quantity ??
                  item.current_quantity ??
                  null;

                return (
                  <div
                    key={item.id || index}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                        <Package size={19} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          SKU: {product.sku}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                      {quantity === null ? "Low stock" : `${quantity} left`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* PLATFORM ACTIVITY */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <SectionHeading
          title="Platform Activity"
          subtitle="Order status counts from the currently loaded order records"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: "Orders Delivered",
              value: orderStatusSummary.Delivered,
              icon: CheckCircle2,
              color: "text-green-600 bg-green-50",
            },
            {
              title: "Orders Processing",
              value: orderStatusSummary.Processing,
              icon: Clock3,
              color: "text-blue-600 bg-blue-50",
            },
            {
              title: "Orders Pending",
              value: orderStatusSummary.Pending,
              icon: Truck,
              color: "text-amber-600 bg-amber-50",
            },
            {
              title: "Orders Cancelled",
              value: orderStatusSummary.Cancelled,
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
                    {loading ? "..." : item.value}
                  </p>
                  <p className="text-xs text-gray-500">{item.title}</p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-gray-400">
          Low-stock records available: {loading ? "..." : lowStockCount ?? "—"}
        </p>
      </section>
    </div>
  );
}
