"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Package,
  Boxes,
  AlertTriangle,
  XCircle,
  Plus,
  Minus,
  Eye,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const PAGE_SIZE = 100;

const getStatus = (item) => {
  const status = item.stock_status;

  if (status === "OUT_OF_STOCK" || item.is_out_of_stock) return "Out of Stock";
  if (status === "LOW_STOCK" || item.is_low_stock) return "Low Stock";
  if (status === "INACTIVE" || item.is_active === false) return "Inactive";
  if (status === "UNTRACKED") return "Untracked";

  return "In Stock";
};

const statusStyles = {
  "In Stock": "bg-green-50 text-green-700",
  "Low Stock": "bg-amber-50 text-amber-700",
  "Out of Stock": "bg-red-50 text-red-600",
  Inactive: "bg-gray-100 text-gray-600",
  Untracked: "bg-blue-50 text-blue-700",
};

const extractResults = (data) =>
  Array.isArray(data) ? data : data?.results || [];

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">{value}</h3>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-3 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [adjustmentItem, setAdjustmentItem] = useState(null);
  const [adjustmentType, setAdjustmentType] = useState("Stock In");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("New Stock");

  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: "1",
        page_size: String(PAGE_SIZE),
        ordering: "-updated_at",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (statusFilter !== "All") {
        const statusMap = {
          "In Stock": "IN_STOCK",
          "Low Stock": "LOW_STOCK",
          "Out of Stock": "OUT_OF_STOCK",
          Inactive: "INACTIVE",
          Untracked: "UNTRACKED",
        };

        params.set("stock_status", statusMap[statusFilter]);
      }

      const firstResponse = await apiRequest(
        `/inventory/?${params.toString()}`,
        { method: "GET", authenticated: true }
      );

      const firstResults = extractResults(firstResponse);
      const count = Number(firstResponse?.count);

      let allResults = [...firstResults];

      if (Number.isFinite(count) && count > firstResults.length) {
        const totalPages = Math.ceil(count / PAGE_SIZE);

        for (let page = 2; page <= totalPages; page += 1) {
          const pageParams = new URLSearchParams(params);
          pageParams.set("page", String(page));

          const response = await apiRequest(
            `/inventory/?${pageParams.toString()}`,
            { method: "GET", authenticated: true }
          );

          allResults = [...allResults, ...extractResults(response)];
        }
      }

      setInventory(allResults);
      setTotalRecords(
        Number.isFinite(count) ? count : allResults.length
      );
    } catch (err) {
      setError(getErrorMessage(err));
      setInventory([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchInventory();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchInventory]);

  const stats = useMemo(() => {
    return {
      totalProducts: totalRecords,
      totalUnits: inventory.reduce(
        (sum, item) => sum + Number(item.available_quantity || 0),
        0
      ),
      lowStock: inventory.filter(
        (item) => getStatus(item) === "Low Stock"
      ).length,
      outOfStock: inventory.filter(
        (item) => getStatus(item) === "Out of Stock"
      ).length,
    };
  }, [inventory, totalRecords]);

  const openAdjustment = (item, type) => {
    setAdjustmentItem(item);
    setAdjustmentType(type);
    setQuantity("");
    setReason(type === "Stock In" ? "New Stock" : "Damaged Stock");
  };

  const closeAdjustment = () => {
    if (submitting) return;
    setAdjustmentItem(null);
    setQuantity("");
  };

  const handleAdjustment = async (e) => {
    e.preventDefault();

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount <= 0) {
      alert("Please enter a valid whole number.");
      return;
    }

    if (
      adjustmentType === "Stock Out" &&
      amount > Number(adjustmentItem.available_quantity || 0)
    ) {
      alert("Stock Out quantity cannot exceed available stock.");
      return;
    }

    try {
      setSubmitting(true);

      const isStockIn = adjustmentType === "Stock In";

      const endpoint = isStockIn
        ? `/inventory/${adjustmentItem.id}/stock-in/`
        : `/inventory/${adjustmentItem.id}/stock-out/`;

      const movementType = isStockIn
        ? reason === "Customer Return"
          ? "RETURN"
          : "STOCK_IN"
        : reason === "Damaged Stock"
          ? "DAMAGE"
          : "STOCK_OUT";

      const payload = {
        quantity: amount,
        movement_type: movementType,
        reason,
      };

      await apiRequest(endpoint, {
        method: "POST",
        authenticated: true,
        body: payload,
      });

      setAdjustmentItem(null);
      setQuantity("");

      await fetchInventory();

      alert("Inventory updated successfully.");
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor stock levels and manage inventory.
          </p>
        </div>

        <button
          onClick={fetchInventory}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Inventory
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">
            Unable to load inventory
          </p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            onClick={fetchInventory}
            className="mt-3 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Inventory Records"
          value={stats.totalProducts}
          description="Total records matching the current filters"
          icon={Package}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Available Units"
          value={stats.totalUnits}
          description="Available stock across loaded records"
          icon={Boxes}
          color="bg-purple-50 text-purple-600"
        />
        <StatCard
          title="Low Stock"
          value={stats.lowStock}
          description="Loaded records below reorder threshold"
          icon={AlertTriangle}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Out of Stock"
          value={stats.outOfStock}
          description="Loaded records with zero available stock"
          icon={XCircle}
          color="bg-red-50 text-red-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/admin/inventory/low-stock"
          className="flex items-center justify-between rounded-2xl border border-amber-100 bg-white p-5 shadow-sm transition hover:border-amber-300 hover:shadow-md"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Low Stock Products</h3>
              <p className="mt-1 text-xs text-gray-500">
                Review products requiring restocking.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
            {stats.lowStock}
          </span>
        </Link>

        <Link
          href="/admin/inventory/out-of-stock"
          className="flex items-center justify-between rounded-2xl border border-red-100 bg-white p-5 shadow-sm transition hover:border-red-300 hover:shadow-md"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <XCircle size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Out of Stock Products</h3>
              <p className="mt-1 text-xs text-gray-500">
                Review products with no available stock.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
            {stats.outOfStock}
          </span>
        </Link>
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-gray-900">Inventory Overview</h2>
            <p className="mt-1 text-xs text-gray-500">
              {inventory.length} records loaded
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product or SKU..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
            >
              <option value="All">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
              <option value="Inactive">Inactive</option>
              <option value="Untracked">Untracked</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Total Quantity</th>
                <th className="px-5 py-4">Available</th>
                <th className="px-5 py-4">Reserved</th>
                <th className="px-5 py-4">Low Stock Threshold</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <Loader2
                      className="mx-auto animate-spin text-red-500"
                      size={28}
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading inventory...
                    </p>
                  </td>
                </tr>
              ) : (
                <>
                  {inventory.map((item) => {
                    const status = getStatus(item);
                    const product = item.product_detail || {};
                    const variant = item.variant_detail || {};

                    return (
                      <tr
                        key={item.id}
                        className="transition hover:bg-gray-50/70"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-gray-900">
                            {product.name || product.title || "Product"}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {variant.sku || product.sku || "SKU unavailable"}
                            {variant.name ? ` · ${variant.name}` : ""}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                          {item.quantity ?? 0}
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-sm font-bold text-gray-900">
                            {item.available_quantity ?? 0}
                          </span>
                          <p className="text-xs text-gray-400">units</p>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.reserved_quantity ?? 0}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.low_stock_threshold ?? 0}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              statusStyles[status] || statusStyles["In Stock"]
                            }`}
                          >
                            {status}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              href={`/admin/inventory/${item.id}`}
                              title="View Details"
                              className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            >
                              <Eye size={16} />
                            </Link>

                            <button
                              onClick={() => openAdjustment(item, "Stock In")}
                              title="Stock In"
                              className="rounded-lg border border-green-200 p-2 text-green-600 hover:bg-green-50"
                            >
                              <Plus size={16} />
                            </button>

                            <button
                              onClick={() => openAdjustment(item, "Stock Out")}
                              disabled={!item.available_quantity}
                              title="Stock Out"
                              className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Minus size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {inventory.length === 0 && (
                    <tr>
                      <td colSpan="7" className="px-5 py-14 text-center">
                        <Package
                          size={35}
                          className="mx-auto text-gray-300"
                        />
                        <p className="mt-3 font-semibold text-gray-700">
                          No inventory records found
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                          Try changing your search or filters.
                        </p>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {adjustmentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {adjustmentType}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {(adjustmentItem.product_detail || {}).name ||
                    (adjustmentItem.product_detail || {}).title ||
                    "Selected product"}
                </p>
              </div>

              <button
                onClick={closeAdjustment}
                disabled={submitting}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleAdjustment} className="space-y-4">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">
                  Current Available Stock
                </p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {adjustmentItem.available_quantity ?? 0} units
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Adjustment Type
                </label>
                <select
                  value={adjustmentType}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    setAdjustmentType(nextType);
                    setReason(
                      nextType === "Stock In"
                        ? "New Stock"
                        : "Damaged Stock"
                    );
                  }}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  <option>Stock In</option>
                  <option>Stock Out</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Quantity
                </label>
                <input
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
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Reason
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  {adjustmentType === "Stock In" ? (
                    <>
                      <option>New Stock</option>
                      <option>Purchase Received</option>
                      <option>Customer Return</option>
                    </>
                  ) : (
                    <>
                      <option>Damaged Stock</option>
                      <option>Lost Stock</option>
                      <option>Manual Correction</option>
                    </>
                  )}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeAdjustment}
                  disabled={submitting}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
                    adjustmentType === "Stock In"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {submitting && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  Confirm Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}