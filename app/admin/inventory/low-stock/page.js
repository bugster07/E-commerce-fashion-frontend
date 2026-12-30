"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  AlertTriangle,
  Package,
  Plus,
  Eye,
  X,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const PAGE_SIZE = 100;

const extractResults = (data) =>
  Array.isArray(data) ? data : data?.results || [];

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

export default function LowStockPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("New Stock");
  const [modalError, setModalError] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const fetchLowStock = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const allItems = [];
      let page = 1;
      let totalCount = null;

      while (true) {
        const params = new URLSearchParams({
          stock_status: "LOW_STOCK",
          page: String(page),
          page_size: String(PAGE_SIZE),
          ordering: "available_quantity",
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        const data = await apiRequest(
          `/inventory/?${params.toString()}`,
          { method: "GET", authenticated: true }
        );

        const results = extractResults(data);
        allItems.push(...results);

        if (typeof data?.count === "number") {
          totalCount = data.count;
        }

        if (
          results.length === 0 ||
          results.length < PAGE_SIZE ||
          (totalCount !== null && allItems.length >= totalCount)
        ) {
          break;
        }

        page += 1;
      }

      setItems(allItems);
    } catch (err) {
      setItems([]);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    fetchLowStock();
  }, [fetchLowStock]);

  const stats = useMemo(() => {
    return {
      count: items.length,
      available: items.reduce(
        (sum, item) => sum + Number(item.available_quantity || 0),
        0
      ),
      required: items.reduce((sum, item) => {
        const threshold = Number(item.low_stock_threshold || 0);
        const available = Number(item.available_quantity || 0);
        return sum + Math.max(0, threshold - available);
      }, 0),
    };
  }, [items]);

  const closeModal = () => {
    if (submitting) return;

    setSelected(null);
    setQuantity("");
    setReason("New Stock");
    setModalError("");
  };

  const handleRestock = async (e) => {
    e.preventDefault();

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount < 1) {
      setModalError("Please enter a valid whole quantity greater than zero.");
      return;
    }

    if (!selected?.id) {
      setModalError("Inventory record not found. Please refresh the page.");
      return;
    }

    try {
      setSubmitting(true);
      setModalError("");

      const movementType =
        reason === "Customer Return" ? "RETURN" : "STOCK_IN";

      await apiRequest(`/inventory/${selected.id}/stock-in/`, {
        method: "POST",
        authenticated: true,
        body: {
          quantity: amount,
          movement_type: movementType,
          reason,
        },
      });

      setSelected(null);
      setQuantity("");
      setReason("New Stock");

      await fetchLowStock();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <Link
          href="/admin/inventory"
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Inventory
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Low Stock Products
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Products that have reached or fallen below their reorder level.
            </p>
          </div>

          <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700">
            {loading ? "Loading..." : `${stats.count} Products Need Attention`}
          </span>
        </div>
      </div>

      {/* Alert */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 text-amber-600"
            size={20}
          />
          <div>
            <p className="text-sm font-semibold text-amber-800">
              Restocking Alert
            </p>
            <p className="mt-1 text-xs text-amber-700">
              Review these products and replenish their stock before they run out.
            </p>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">
            Unable to load low-stock products
          </p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={fetchLowStock}
            className="mt-2 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Low Stock Products</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {loading ? "—" : stats.count}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Available Units</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {loading ? "—" : stats.available}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Units Needed to Reach Threshold
          </p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {loading ? "—" : stats.required}
          </p>
        </div>
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              Restocking Required
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {loading ? "Loading records..." : `${items.length} matching inventory records`}
            </p>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product or SKU..."
                maxLength={100}
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={fetchLowStock}
              disabled={loading}
              title="Refresh"
              aria-label="Refresh low-stock products"
              className="rounded-xl border border-gray-200 px-3 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Available Stock</th>
                <th className="px-5 py-4">Total Quantity</th>
                <th className="px-5 py-4">Reorder Threshold</th>
                <th className="px-5 py-4">Required Units</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <Loader2
                      size={28}
                      className="mx-auto animate-spin text-red-500"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading low-stock products...
                    </p>
                  </td>
                </tr>
              ) : items.length > 0 ? (
                items.map((item) => {
                  const product = item.product_detail || {};
                  const variant = item.variant_detail || {};

                  const available = Number(item.available_quantity || 0);
                  const threshold = Number(item.low_stock_threshold || 0);
                  const required = Math.max(0, threshold - available);

                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-900">
                          {product.name || product.title || "Product"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {variant.sku || product.sku || "SKU unavailable"}
                          {variant.name ? ` · ${variant.name}` : ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-bold text-amber-600">
                          {available}
                        </span>
                        <span className="ml-1 text-xs text-gray-400">
                          units
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {item.quantity ?? 0}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {threshold}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                        {required} units
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/inventory/${item.id}`}
                            title="View details"
                            aria-label={`View ${product.name || "product"} details`}
                            className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100"
                          >
                            <Eye size={16} />
                          </Link>

                          <button
                            type="button"
                            onClick={() => {
                              setSelected(item);
                              setQuantity("");
                              setReason("New Stock");
                              setModalError("");
                            }}
                            title="Restock"
                            aria-label={`Restock ${product.name || "product"}`}
                            className="rounded-lg bg-red-600 p-2 text-white hover:bg-red-700"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <Package
                      size={35}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 font-semibold text-gray-700">
                      No low-stock products found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      No inventory records currently match the low-stock filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Restock Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleRestock}
            className="w-full max-w-md space-y-5 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Restock Product
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {selected.product_detail?.name ||
                    selected.product_detail?.title ||
                    "Selected product"}
                </p>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={closeModal}
                aria-label="Close restock modal"
                className="text-gray-400 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 text-sm">
              Current available stock:{" "}
              <strong>{selected.available_quantity ?? 0}</strong>
              <br />
              Reorder threshold:{" "}
              <strong>{selected.low_stock_threshold ?? 0}</strong>
            </div>

            {modalError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {modalError}
              </div>
            )}

            <div>
              <label
                htmlFor="restock-quantity"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Add Quantity
              </label>
              <input
                id="restock-quantity"
                type="number"
                min="1"
                step="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
              />
            </div>

            <div>
              <label
                htmlFor="restock-reason"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Reason
              </label>
              <select
                id="restock-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
              >
                <option value="New Stock">New Stock</option>
                <option value="Purchase Received">Purchase Received</option>
                <option value="Customer Return">Customer Return</option>
              </select>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={closeModal}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                {submitting ? "Updating..." : "Update Stock"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}