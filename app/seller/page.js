
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { apiRequest } from "../../lib/api";

import StatsCard from "../../components/seller/StatsCard";
import RecentOrders from "../../components/seller/RecentOrders";
import SalesOverview from "../../components/seller/SalesOverview";
import TopProducts from "../../components/seller/TopProducts";

function getResults(data) {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data?.results)) return data.data.results;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function getProductId(item) {
  if (item?.product && typeof item.product === "object") {
    return String(item.product.id || "");
  }

  return String(item?.product || item?.product_id || "");
}

function getProductImage(product) {
  const primaryImage = product.primary_image;

  if (typeof primaryImage === "string") return primaryImage;
  if (primaryImage?.image) return primaryImage.image;

  const images = Array.isArray(product.images) ? product.images : [];

  const primary = images.find((image) => image?.is_primary);
  const selected = primary || images[0];

  if (typeof selected === "string") return selected;
  return selected?.image || selected?.url || null;
}

function getProductCategory(product) {
  if (product.category_detail?.name) {
    return product.category_detail.name;
  }

  if (product.category_name) return product.category_name;

  if (typeof product.category === "object") {
    return product.category?.name || "Uncategorized";
  }

  return "Uncategorized";
}

function getInventoryStock(inventory) {
  return inventory.reduce((total, item) => {
    const quantity = Number(
      item.available_quantity ?? item.quantity ?? 0
    );

    return total + (Number.isFinite(quantity) ? quantity : 0);
  }, 0);
}

export default function SellerDashboard() {
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [inventoryError, setInventoryError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    setInventoryError("");

    try {
      // Fetch seller catalogue.
      const productResponse = await apiRequest(
        "catalog/products/?page_size=100",
        { authenticated: true }
      );

      setProducts(getResults(productResponse));

      // Inventory is a separate API and may require additional permissions.
      try {
        const inventoryResponse = await apiRequest(
          "inventory/?page_size=100",
          { authenticated: true }
        );

        setInventory(getResults(inventoryResponse));
      } catch (inventoryErr) {
        setInventory([]);

        setInventoryError(
          inventoryErr.status === 403
            ? "Your account does not have inventory access yet."
            : inventoryErr.status === 401
              ? "Your session may have expired. Please log in again."
              : inventoryErr.message || "Inventory could not be loaded."
        );
      }
    } catch (err) {
      setProducts([]);
      setInventory([]);

      setError(
        err.status === 401
          ? "Your session has expired. Please log in again."
          : err.status === 403
            ? "You do not have permission to access the product catalogue."
            : err.message || "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Product statistics.
  const totalProducts = products.length;

  const activeProducts = products.filter(
    (product) => product.is_active === true
  ).length;

  const pendingProducts = products.filter(
    (product) =>
      String(product.status || "").toLowerCase() ===
      "pending approval"
  ).length;

  // Match inventory records with their products.
  const inventoryByProduct = useMemo(() => {
    const map = new Map();

    inventory.forEach((item) => {
      const productId = getProductId(item);

      if (!productId) return;

      const existing = map.get(productId) || {
        stock: 0,
        lowStock: false,
      };

      const quantity = Number(
        item.available_quantity ?? item.quantity ?? 0
      );

      const threshold = Number(item.low_stock_threshold ?? 0);

      existing.stock += Number.isFinite(quantity) ? quantity : 0;

      if (
        item.is_active !== false &&
        quantity <= threshold
      ) {
        existing.lowStock = true;
      }

      map.set(productId, existing);
    });

    return map;
  }, [inventory]);

  const totalStock = getInventoryStock(inventory);

  const lowStockItems = inventory.filter((item) => {
    const quantity = Number(
      item.available_quantity ?? item.quantity ?? 0
    );

    const threshold = Number(item.low_stock_threshold ?? 0);

    return (
      item.is_active !== false &&
      quantity <= threshold
    );
  }).length;

  // Prepare products for the dashboard component.
  // This is a catalogue list, not a verified sales ranking.
  const dashboardProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => {
        return (
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime()
        );
      })
      .slice(0, 5)
      .map((product) => {
        const inventoryInfo = inventoryByProduct.get(
          String(product.id)
        );

        return {
          ...product,
          primary_image: getProductImage(product),
          category_name: getProductCategory(product),
          stock: inventoryInfo ? inventoryInfo.stock : null,
        };
      });
  }, [products, inventoryByProduct]);

  const stats = [
    {
      title: "Total Revenue",
      value: null,
      unavailable: true,
      description: "Seller analytics API required",
      icon: IndianRupee,
      iconColor: "bg-red-50 text-red-600",
      format: "currency",
    },
    {
      title: "Total Orders",
      value: null,
      unavailable: true,
      description: "Seller orders API required",
      icon: ShoppingBag,
      iconColor: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Products",
      value: totalProducts,
      unavailable: false,
      description: `${activeProducts} active products`,
      icon: Package,
      iconColor: "bg-purple-50 text-purple-600",
    },
    {
      title: "Total Customers",
      value: null,
      unavailable: true,
      description: "Seller customers API required",
      icon: Users,
      iconColor: "bg-orange-50 text-orange-600",
    },
  ];

  return (
    <div className="space-y-7">

      {/* Dashboard Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-gray-400">
            Overview / Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here&apos;s what&apos;s happening with your store.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Dashboard
        </button>
      </div>

      {/* Product API Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <div>
            <p className="font-semibold">
              Dashboard data unavailable
            </p>

            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Inventory Permission Notice */}
      {inventoryError && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <div>
            <p className="font-semibold">
              Inventory access unavailable
            </p>

            <p className="mt-1">{inventoryError}</p>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatsCard
            key={stat.title}
            {...stat}
            loading={loading}
          />
        ))}
      </div>

      {/* Inventory Overview */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-gray-900">
                Inventory Overview
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Current stock across your inventory
              </p>
            </div>

            <Link
              href="/seller/inventory"
              className="text-xs font-bold text-red-600 hover:text-red-700"
            >
              Manage Inventory{" "}
              <ArrowUpRight size={14} className="inline" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-gray-50 p-5">
              <p className="text-xs text-gray-500">
                Total Available Stock
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
                {loading
                  ? "..."
                  : inventoryError
                    ? "—"
                    : totalStock.toLocaleString("en-IN")}
              </h2>
            </div>

            <div className="rounded-xl bg-red-50 p-5">
              <p className="text-xs text-red-600">
                Low Stock Items
              </p>

              <h2 className="mt-2 text-3xl font-extrabold text-red-600">
                {loading
                  ? "..."
                  : inventoryError
                    ? "—"
                    : lowStockItems}
              </h2>
            </div>
          </div>
        </div>

        {/* Product Summary */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-gray-900">
            Product Summary
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Your current catalog
          </p>

          <div className="mt-7 space-y-6">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-green-600">
                  <CheckCircle2 size={19} />
                </div>

                <span className="text-xs font-bold text-gray-800">
                  Active Products
                </span>
              </div>

              <span className="text-lg font-extrabold text-gray-900">
                {loading ? "..." : activeProducts}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                  <Clock size={19} />
                </div>

                <span className="text-xs font-bold text-gray-800">
                  Pending Review
                </span>
              </div>

              <span className="text-lg font-extrabold text-gray-900">
                {loading ? "..." : pendingProducts}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-500">
                  <Package size={19} />
                </div>

                <span className="text-xs font-bold text-gray-800">
                  Total Products
                </span>
              </div>

              <span className="text-lg font-extrabold text-gray-900">
                {loading ? "..." : totalProducts}
              </span>
            </div>

          </div>
        </div>
      </div>

      {/* Sales Overview */}
      <SalesOverview
        salesData={{}}
        loading={false}
      />

      {/* Recent Orders */}
      <RecentOrders
        orders={[]}
        loading={false}
      />

      {/* Products */}
      <TopProducts
        products={dashboardProducts}
        title="Your Products"
        subtitle="Recently added products from your catalogue"
        loading={loading}
        error={error}
        onRetry={loadDashboard}
      />

      {/* Footer Note */}
      <p className="text-center text-[10px] text-gray-400">
        Dashboard metrics are displayed only when supported by connected APIs.
      </p>
    </div>
  );
}
