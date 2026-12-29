
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Package,
  CheckCircle2,
  FileEdit,
  AlertTriangle,
  Pencil,
  Trash2,
  X,
  ChevronDown,
  RefreshCw,
  Image as ImageIcon,
} from "lucide-react";

import { apiRequest } from "../../../lib/api";

// ---------------- HELPERS ----------------

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.data?.results)) return response.data.results;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const formatCurrency = (value, currency = "INR") => {
  if (value === null || value === undefined || value === "") return "—";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
};

const getStatus = (offer, stock) => {
  const status = String(offer.status || "").toUpperCase();

  if (offer.admin_suspended) return "Suspended";
  if (offer.seller_disabled) return "Deactivated";

  if (status === "PENDING_REVIEW") return "Pending Review";
  if (status === "REJECTED") return "Rejected";
  if (status === "WITHDRAWN") return "Withdrawn";
  if (status === "DRAFT") return "Draft";

  if (status === "APPROVED") {
    if (stock === 0) return "Out of Stock";
    return "Active";
  }

  return status || "Unknown";
};

// ---------------- STATUS BADGE ----------------

function StatusBadge({ status }) {
  const styles = {
    Active: "bg-green-50 text-green-600",
    Draft: "bg-gray-100 text-gray-600",
    "Out of Stock": "bg-red-50 text-red-600",
    "Pending Review": "bg-amber-50 text-amber-700",
    Rejected: "bg-red-50 text-red-600",
    Withdrawn: "bg-gray-100 text-gray-600",
    Suspended: "bg-red-50 text-red-600",
    Deactivated: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

// ---------------- MAIN PAGE ----------------

export default function SellerProductsPage() {
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const [deleteProduct, setDeleteProduct] = useState(null);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [inventoryWarning, setInventoryWarning] = useState("");

  // ---------------- FETCH PRODUCTS ----------------

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    setInventoryWarning("");

    try {
      const [offerResponse, inventoryResponse] = await Promise.all([
        apiRequest("vendor/offers/?page_size=100", {
          method: "GET",
          authenticated: true,
        }),

        apiRequest("vendor/inventory/?page_size=100", {
          method: "GET",
          authenticated: true,
        }).catch((err) => {
          console.error("Inventory API error:", err);

          setInventoryWarning(
            "Inventory data is currently unavailable."
          );

          return [];
        }),
      ]);

      const offers = getList(offerResponse);
      const inventory = getList(inventoryResponse);

      // Aggregate stock from all seller warehouses.
      const inventoryMap = {};

      inventory.forEach((item) => {
        if (!item.offer_id) return;

        if (!inventoryMap[item.offer_id]) {
          inventoryMap[item.offer_id] = {
            quantity: 0,
            available_quantity: 0,
            records: 0,
          };
        }

        inventoryMap[item.offer_id].quantity += Number(
          item.quantity || 0
        );

        inventoryMap[item.offer_id].available_quantity += Number(
          item.available_quantity || 0
        );

        inventoryMap[item.offer_id].records += 1;
      });

      // Fetch documented master product and offer pricing.
      const hydratedOffers = await Promise.all(
        offers.map(async (offer) => {
          const [masterResult, priceResult] = await Promise.allSettled([
            apiRequest(
              `vendor/offers/masters/${offer.product_id}/`,
              {
                method: "GET",
                authenticated: true,
              }
            ),

            apiRequest(
              `vendor/offers/${offer.offer_id}/prices/?currency=INR`,
              {
                method: "GET",
                authenticated: true,
              }
            ),
          ]);

          const master =
            masterResult.status === "fulfilled"
              ? masterResult.value
              : null;

          if (masterResult.status === "rejected") {
            console.error(
              "Master product details failed:",
              offer.product_id,
              masterResult.reason
            );
          }

          const prices =
            priceResult.status === "fulfilled"
              ? getList(priceResult.value)
              : [];

          if (priceResult.status === "rejected") {
            console.error(
              "Offer pricing failed:",
              offer.offer_id,
              priceResult.reason
            );
          }

          const activePrice = prices.find(
            (price) => price.is_active === true
          );

          const stockRecord = inventoryMap[offer.offer_id];

          const stock = stockRecord
            ? stockRecord.available_quantity
            : null;

          return {
            id: offer.offer_id,
            offer_id: offer.offer_id,
            product_id: offer.product_id,
            variant_id: offer.variant_id,

            name: master?.name || "Catalog product",

            sku: offer.seller_sku || "—",

            // Category name is not included in MasterProductDetail.
            category: "—",

            price: activePrice
              ? Number(activePrice.selling_price)
              : null,

            currency: activePrice?.currency || "INR",

            mrp: activePrice
              ? Number(activePrice.mrp)
              : null,

            stock,

            // Sales count is not exposed by the offer summary.
            sales: null,

            image: null,

            status: getStatus(offer, stock),

            seller_disabled: offer.seller_disabled,
            admin_suspended: offer.admin_suspended,

            offer_status: offer.status,

            available_actions: offer.available_actions || [],
          };
        })
      );

      setProducts(hydratedOffers);
    } catch (err) {
      console.error("Products fetch error:", err);

      setError(
        err.message || "Unable to load products. Please try again."
      );

      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ---------------- CATEGORIES ----------------

  const categories = useMemo(() => {
    const unique = [
      ...new Set(
        products
          .map((product) => product.category)
          .filter((item) => item && item !== "—")
      ),
    ];

    return ["All", ...unique];
  }, [products]);

  // ---------------- FILTERS ----------------

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const term = search.toLowerCase().trim();

      const matchesSearch =
        product.name.toLowerCase().includes(term) ||
        product.sku.toLowerCase().includes(term) ||
        product.id.toLowerCase().includes(term);

      const matchesCategory =
        category === "All" || product.category === category;

      const matchesStatus =
        status === "All" || product.status === status;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [products, search, category, status]);

  // ---------------- STATISTICS ----------------

  const stats = [
    {
      title: "Total Products",
      value: products.length,
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Products",
      value: products.filter((p) => p.status === "Active").length,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Draft Products",
      value: products.filter((p) => p.status === "Draft").length,
      icon: FileEdit,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Out of Stock",
      value: products.filter((p) => p.stock === 0).length,
      icon: AlertTriangle,
      color: "bg-red-50 text-red-600",
    },
  ];

  // ---------------- DEACTIVATE OFFER ----------------

  const handleDelete = async () => {
    if (!deleteProduct?.offer_id || deleting) return;

    try {
      setDeleting(true);
      setError("");

      await apiRequest(
        `vendor/offers/${deleteProduct.offer_id}/deactivate/`,
        {
          method: "POST",
          authenticated: true,
          body: {},
        }
      );

      setDeleteProduct(null);

      await fetchProducts();
    } catch (err) {
      console.error("Offer deactivation error:", err);

      setError(
        err.message || "Unable to deactivate this offer."
      );
    } finally {
      setDeleting(false);
    }
  };

  // ---------------- UI ----------------

  return (
    <div className="space-y-7">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-gray-400">
            Seller / Products
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-gray-900">
            Products
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your store products, pricing and inventory.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">

          <button
            type="button"
            onClick={fetchProducts}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href="/seller/products/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-red-700"
          >
            <Plus size={17} />
            Add New Product
          </Link>

        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={fetchProducts}
            className="text-xs font-bold text-red-700 underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* INVENTORY WARNING */}

      {inventoryWarning && (
        <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-xs text-amber-700">
          {inventoryWarning}
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className={`w-fit rounded-xl p-3 ${stat.color}`}>
                <Icon size={21} />
              </div>

              <p className="mt-4 text-xs font-medium text-gray-500">
                {stat.title}
              </p>

              <h2 className="mt-1 text-2xl font-extrabold text-gray-900">
                {loading ? "—" : stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* PRODUCT TABLE */}

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* FILTERS */}

        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              All Products
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              {loading
                ? "Loading products..."
                : `${filteredProducts.length} products found`}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">

            {/* SEARCH */}

            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 sm:w-64">
              <Search size={16} className="shrink-0 text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products or SKU..."
                className="w-full bg-transparent text-xs outline-none placeholder:text-gray-400"
              />
            </div>

            {/* CATEGORY */}

            <div className="relative">
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-9 text-xs font-semibold text-gray-600 outline-none sm:w-40"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item === "All" ? "All Categories" : item}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-3 text-gray-400"
              />
            </div>

            {/* STATUS */}

            <div className="relative">
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-9 text-xs font-semibold text-gray-600 outline-none sm:w-36"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Pending Review">Pending Review</option>
                <option value="Rejected">Rejected</option>
                <option value="Out of Stock">Out of Stock</option>
                <option value="Deactivated">Deactivated</option>
                <option value="Suspended">Suspended</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-3 text-gray-400"
              />
            </div>

          </div>
        </div>

        {/* TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">

            <thead className="bg-gray-50">
              <tr className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">SKU</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Stock</th>
                <th className="px-5 py-4">Sales</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <RefreshCw
                      size={25}
                      className="mx-auto animate-spin text-red-500"
                    />

                    <p className="mt-3 text-sm font-semibold text-gray-500">
                      Loading products...
                    </p>
                  </td>
                </tr>
              ) : filteredProducts.length > 0 ? (

                filteredProducts.map((product) => (
                  <tr
                    key={product.offer_id}
                    className="text-xs text-gray-600 transition hover:bg-gray-50"
                  >

                    {/* PRODUCT */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-red-50 text-red-600">
                          <ImageIcon size={17} />
                        </div>

                        <div>
                          <span className="font-bold text-gray-800">
                            {product.name}
                          </span>

                          <p className="mt-1 text-[10px] text-gray-400">
                            Offer: {product.offer_id.slice(0, 8)}
                          </p>
                        </div>

                      </div>
                    </td>

                    {/* SKU */}

                    <td className="px-5 py-4 font-medium text-gray-500">
                      {product.sku}
                    </td>

                    {/* CATEGORY */}

                    <td className="px-5 py-4">
                      {product.category}
                    </td>

                    {/* PRICE */}

                    <td className="px-5 py-4 font-bold text-gray-800">
                      {formatCurrency(product.price, product.currency)}
                    </td>

                    {/* STOCK */}

                    <td className="px-5 py-4">
                      <span
                        className={`font-semibold ${
                          product.stock !== null && product.stock <= 10
                            ? "text-red-500"
                            : "text-gray-700"
                        }`}
                      >
                        {product.stock === null ? "—" : product.stock}
                      </span>
                    </td>

                    {/* SALES */}

                    <td className="px-5 py-4">
                      —
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-4">
                      <StatusBadge status={product.status} />
                    </td>

                    {/* ACTIONS */}

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <Link
                          href={`/seller/products/${product.offer_id}`}
                          title="View offer"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={14} />
                        </Link>

                        <button
                          type="button"
                          title="Deactivate offer"
                          disabled={
                            product.offer_status !== "APPROVED" ||
                            product.seller_disabled ||
                            product.admin_suspended
                          }
                          onClick={() => setDeleteProduct(product)}
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          <Trash2 size={14} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <Package
                      size={32}
                      className="mx-auto text-gray-300"
                    />

                    <p className="mt-3 text-sm font-bold text-gray-600">
                      {error
                        ? "Products could not be loaded"
                        : "No products found"}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      Try changing your search or filters, or add a new product.
                    </p>

                    {!error && (
                      <Link
                        href="/seller/products/add"
                        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700"
                      >
                        <Plus size={14} />
                        Add New Product
                      </Link>
                    )}
                  </td>
                </tr>

              )}

            </tbody>
          </table>
        </div>

      </div>

      {/* DEACTIVATE MODAL */}

      {deleteProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <Trash2 size={21} />
              </div>

              <button
                type="button"
                onClick={() => setDeleteProduct(null)}
                disabled={deleting}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              Deactivate Offer?
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to deactivate{" "}
              <span className="font-bold text-gray-800">
                {deleteProduct.name}
              </span>
              ?
            </p>

            <p className="mt-2 text-xs text-gray-400">
              This deactivates your seller offer, not the shared master product.
            </p>

            <div className="mt-6 flex gap-3">

              <button
                type="button"
                onClick={() => setDeleteProduct(null)}
                disabled={deleting}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-xs font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deactivating..." : "Deactivate Offer"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
