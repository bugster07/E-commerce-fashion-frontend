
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

function unwrap(response) {
  return response?.data?.data ?? response?.data ?? response;
}

function getResults(response) {
  const data = unwrap(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function getOfferId(item) {
  return String(item?.offer_id || "");
}

function getInventoryStock(inventory) {
  return inventory.reduce((total, item) => {
    const quantity = Number(item.available_quantity ?? 0);

    return total + (Number.isFinite(quantity) ? quantity : 0);
  }, 0);
}

function getOfferStatus(offer) {
  return String(offer?.status || "").toLowerCase();
}

function isActiveOffer(offer) {
  return (
    getOfferStatus(offer) === "approved" &&
    offer?.seller_disabled !== true &&
    offer?.admin_suspended !== true
  );
}

function isPendingOffer(offer) {
  return [
    "submitted",
    "pending",
    "pending_review",
    "under_review",
  ].includes(getOfferStatus(offer));
}

function getProductCategory(product) {
  return (
    product?.category_detail?.name ||
    product?.category_name ||
    (typeof product?.category === "object"
      ? product.category?.name
      : null) ||
    "Uncategorized"
  );
}

export default function SellerDashboard() {
  const [offers, setOffers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [dashboardProducts, setDashboardProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [inventoryError, setInventoryError] = useState("");

  // -----------------------------------------
  // FETCH SELLER OFFERS AND INVENTORY
  // -----------------------------------------

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    setInventoryError("");

    try {
      // Fetch seller-specific offers.
      const offerResponse = await apiRequest(
        "vendor/offers/",
        {
          method: "GET",
          authenticated: true,
        }
      );

      const offerList = getResults(offerResponse);

      setOffers(offerList);

      // Inventory is a separate API.
      try {
        const inventoryResponse = await apiRequest(
          "vendor/inventory/",
          {
            method: "GET",
            authenticated: true,
          }
        );

        setInventory(getResults(inventoryResponse));
      } catch (inventoryErr) {
        setInventory([]);

        setInventoryError(
          inventoryErr.status === 403
            ? "Your account does not have inventory access yet."
            : inventoryErr.status === 401
              ? "Your session may have expired. Please log in again."
              : inventoryErr.message ||
                "Inventory could not be loaded."
        );
      }

      // Fetch master product information for the latest offers.
      // The offer API does not itself provide product names or images.
      const latestOffers = offerList.slice(0, 5);

      const productResults = await Promise.allSettled(
        latestOffers.map(async (offer) => {
          const response = await apiRequest(
            `vendor/offers/masters/${offer.product_id}/`,
            {
              method: "GET",
              authenticated: true,
            }
          );

          const product = unwrap(response);

          return {
            ...product,
            id: offer.offer_id,
            offer_id: offer.offer_id,
            product_id: offer.product_id,
            variant_id: offer.variant_id,
            seller_sku: offer.seller_sku,
            status: offer.status,
            seller_disabled: offer.seller_disabled,
            admin_suspended: offer.admin_suspended,
          };
        })
      );

      const resolvedProducts = productResults
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);

      setDashboardProducts(resolvedProducts);

    } catch (err) {
      console.error("Seller dashboard error:", err);

      setOffers([]);
      setInventory([]);
      setDashboardProducts([]);

      setError(
        err.status === 401
          ? "Your session has expired. Please log in again."
          : err.status === 403
            ? "You do not have permission to access seller offers."
            : err.message ||
              "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // -----------------------------------------
  // OFFER STATISTICS
  // -----------------------------------------

  const totalProducts = offers.length;

  const activeProducts = offers.filter(
    isActiveOffer
  ).length;

  const pendingProducts = offers.filter(
    isPendingOffer
  ).length;

  const disabledProducts = offers.filter(
    (offer) =>
      offer.seller_disabled === true ||
      offer.admin_suspended === true
  ).length;

  // -----------------------------------------
  // INVENTORY MATCHING BY OFFER ID
  // -----------------------------------------

  const inventoryByOffer = useMemo(() => {
    const map = new Map();

    inventory.forEach((item) => {
      const offerId = String(item.offer_id || "");

      if (!offerId) return;

      const existing = map.get(offerId) || {
        stock: 0,
        lowStock: false,
      };

      const quantity = Number(
        item.available_quantity ?? 0
      );

      const threshold = Number(
        item.low_stock_threshold ?? 0
      );

      existing.stock += Number.isFinite(quantity)
        ? quantity
        : 0;

      if (
        item.is_active !== false &&
        quantity <= threshold
      ) {
        existing.lowStock = true;
      }

      map.set(offerId, existing);
    });

    return map;
  }, [inventory]);

  const totalStock = getInventoryStock(inventory);

  const lowStockItems = inventory.filter((item) => {
    const quantity = Number(item.available_quantity ?? 0);
    const threshold = Number(item.low_stock_threshold ?? 0);

    return (
      item.is_active !== false &&
      quantity <= threshold
    );
  }).length;

  // -----------------------------------------
  // PREPARE PRODUCTS FOR TOP PRODUCTS COMPONENT
  // -----------------------------------------

  const productsForDisplay = useMemo(() => {
    return dashboardProducts.map((product) => {
      const inventoryInfo = inventoryByOffer.get(
        getOfferId(product)
      );

      return {
        ...product,

        // Master product API may not expose image fields.
        primary_image: null,

        category_name: getProductCategory(product),

        stock: inventoryInfo
          ? inventoryInfo.stock
          : null,

        // No sales ranking is available from current APIs.
        sales: null,
      };
    });
  }, [dashboardProducts, inventoryByOffer]);

  // -----------------------------------------
  // DASHBOARD STATS
  // -----------------------------------------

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
      description: `${activeProducts} approved and active offers`,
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

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <div className="space-y-7">

      {/* DASHBOARD HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <p className="text-xs font-medium text-gray-400">
            Overview / Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here's what's happening with your store.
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

      {/* OFFER API ERROR */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="font-semibold">
              Dashboard data unavailable
            </p>

            <p className="mt-1">{error}</p>
          </div>

        </div>
      )}

      {/* INVENTORY ERROR */}

      {inventoryError && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">

          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <div>
            <p className="font-semibold">
              Inventory access unavailable
            </p>

            <p className="mt-1">{inventoryError}</p>
          </div>

        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => (
          <StatsCard
            key={stat.title}
            {...stat}
            loading={loading}
          />
        ))}

      </div>

      {/* INVENTORY OVERVIEW */}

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
              <ArrowUpRight
                size={14}
                className="inline"
              />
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

        {/* PRODUCT SUMMARY */}

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

          <h3 className="text-base font-bold text-gray-900">
            Product Summary
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Your current seller offers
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
                  Total Offers
                </span>
              </div>

              <span className="text-lg font-extrabold text-gray-900">
                {loading ? "..." : totalProducts}
              </span>

            </div>

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-red-50 p-3 text-red-500">
                  <AlertCircle size={19} />
                </div>

                <span className="text-xs font-bold text-gray-800">
                  Disabled / Suspended
                </span>
              </div>

              <span className="text-lg font-extrabold text-gray-900">
                {loading ? "..." : disabledProducts}
              </span>

            </div>

          </div>

        </div>

      </div>

      {/* SALES OVERVIEW */}

      <SalesOverview
        salesData={{}}
        loading={false}
      />

      {/* RECENT ORDERS */}

      <RecentOrders
        orders={[]}
        loading={false}
      />

      {/* SELLER PRODUCTS */}

      <TopProducts
        products={productsForDisplay}
        title="Your Products"
        subtitle="Recently added seller offers"
        loading={loading}
        error={error}
        onRetry={loadDashboard}
      />

      {/* FOOTER */}

      <p className="text-center text-[10px] text-gray-400">
        Dashboard metrics are displayed only when supported by connected APIs.
      </p>

    </div>
  );
}
