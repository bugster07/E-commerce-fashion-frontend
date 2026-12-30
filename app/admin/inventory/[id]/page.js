"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  Boxes,
  Plus,
  Clock,
  X,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const extractResults = (data) =>
  Array.isArray(data) ? data : data?.results || [];

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const getStatus = (item) => {
  if (!item) return "Unknown";
  if (!item.is_active) return "Inactive";
  if (!item.track_inventory) return "Untracked";
  if (item.is_out_of_stock || item.stock_status === "OUT_OF_STOCK") {
    return "Out of Stock";
  }
  if (item.is_low_stock || item.stock_status === "LOW_STOCK") {
    return "Low Stock";
  }
  return "In Stock";
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const movementLabels = {
  INITIAL_STOCK: "Initial Stock",
  STOCK_IN: "Stock In",
  STOCK_OUT: "Stock Out",
  ADJUSTMENT: "Adjustment",
  DAMAGE: "Damaged Stock",
  RETURN: "Customer Return",
  ORDER_FULFILLMENT: "Order Fulfillment",
};

const statusStyles = {
  "In Stock": "bg-green-50 text-green-700",
  "Low Stock": "bg-amber-50 text-amber-700",
  "Out of Stock": "bg-red-50 text-red-600",
  Inactive: "bg-gray-100 text-gray-600",
  Untracked: "bg-blue-50 text-blue-700",
};

export default function InventoryDetailsPage() {
  const params = useParams();
  const id = String(params?.id || "");

  const [item, setItem] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [showAdjustment, setShowAdjustment] = useState(false);
  const [type, setType] = useState("Stock In");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("Purchase Received");

  const fetchDetails = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");

      const [inventoryData, movementData] = await Promise.all([
        apiRequest(`/inventory/${id}/`, {
          method: "GET",
          authenticated: true,
        }),
        apiRequest(
          `/inventory/${id}/movements/?page=1&page_size=100&ordering=-created_at`,
          {
            method: "GET",
            authenticated: true,
          }
        ),
      ]);

      setItem(inventoryData);
      setMovements(extractResults(movementData));
    } catch (err) {
      setError(getErrorMessage(err));
      setItem(null);
      setMovements([]);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const openAdjustment = () => {
    setType("Stock In");
    setReason("Purchase Received");
    setQuantity("");
    setShowAdjustment(true);
  };

  const closeAdjustment = () => {
    if (submitting) return;
    setShowAdjustment(false);
    setQuantity("");
  };

  const handleAdjustment = async (e) => {
    e.preventDefault();

    if (!item) return;

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount < 0) {
      alert("Please enter a valid whole quantity.");
      return;
    }

    if (type !== "Adjust Physical Count" && amount < 1) {
      alert("Quantity must be at least 1.");
      return;
    }

    const available = Number(item.available_quantity || 0);

    if (type === "Stock Out" && amount > available) {
      alert("Stock Out quantity cannot exceed available stock.");
      return;
    }

    try {
      setSubmitting(true);

      let endpoint;
      let payload;

      if (type === "Adjust Physical Count") {
        endpoint = `/inventory/${id}/adjust-stock/`;
        payload = {
          new_quantity: amount,
          reason,
        };
      } else {
        endpoint =
          type === "Stock In"
            ? `/inventory/${id}/stock-in/`
            : `/inventory/${id}/stock-out/`;

        let movementType = "STOCK_IN";

        if (type === "Stock In" && reason === "Customer Return") {
          movementType = "RETURN";
        }

        if (type === "Stock Out") {
          movementType =
            reason === "Damaged Stock"
              ? "DAMAGE"
              : reason === "Order Fulfilled"
                ? "ORDER_FULFILLMENT"
                : "STOCK_OUT";
        }

        payload = {
          quantity: amount,
          movement_type: movementType,
          reason,
        };
      }

      await apiRequest(endpoint, {
        method: "POST",
        authenticated: true,
        body: payload,
      });

      setShowAdjustment(false);
      setQuantity("");

      await fetchDetails();

      alert("Inventory updated successfully.");
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const product = item?.product_detail || {};
  const variant = item?.variant_detail || {};

  const status = getStatus(item);
  const available = item?.available_quantity ?? 0;
  const reserved = item?.reserved_quantity ?? 0;
  const total = item?.quantity ?? 0;
  const threshold = item?.low_stock_threshold ?? 0;

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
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
              Inventory Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View stock information and inventory movement history.
            </p>
          </div>

          <button
            onClick={openAdjustment}
            disabled={!item || loading || !item.is_active}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            <Plus size={17} />
            Adjust Stock
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">
            Unable to load inventory details
          </p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            onClick={fetchDetails}
            className="mt-2 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center">
          <Loader2
            size={32}
            className="mx-auto animate-spin text-red-500"
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading inventory details...
          </p>
        </div>
      ) : !item ? (
        <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center">
          <Package size={38} className="mx-auto text-gray-300" />
          <h2 className="mt-3 font-bold text-gray-800">
            Inventory record not found
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            This inventory record may have been removed or is unavailable.
          </p>
          <Link
            href="/admin/inventory"
            className="mt-4 inline-flex rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Inventory
          </Link>
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <Package size={38} strokeWidth={1.5} />
              </div>

              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900">
                  {product.name || product.title || "Product"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {variant.sku || product.sku || "SKU unavailable"}
                  {variant.name ? ` · ${variant.name}` : ""}
                </p>

                <p className="mt-2 text-sm text-gray-600">
                  {product.short_description ||
                    product.description ||
                    "Inventory information for this product."}
                </p>
              </div>

              <span
                className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                  statusStyles[status] || statusStyles["In Stock"]
                }`}
              >
                {status}
              </span>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">Available Stock</p>
                <Package size={20} className="text-blue-600" />
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {available}
              </p>
              <p className="mt-1 text-xs text-gray-400">Units available</p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">Reserved Stock</p>
                <Boxes size={20} className="text-purple-600" />
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {reserved}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Units reserved for orders
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">Total Stock</p>
                <Package size={20} className="text-green-600" />
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {total}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Total inventory quantity
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">Reorder Level</p>
                <AlertTriangle size={20} className="text-amber-600" />
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {threshold}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Minimum stock threshold
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <Package size={20} />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">
                  Inventory Information
                </h2>
                <p className="text-xs text-gray-500">
                  Inventory configuration and tracking status
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-gray-500">Inventory ID</p>
                <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                  {item.id}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Tracking</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {item.track_inventory ? "Enabled" : "Disabled"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Inventory Record</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {item.is_active ? "Active" : "Inactive"}
                </p>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-gray-100 p-2.5 text-gray-600">
                  <Clock size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">
                    Stock Movement History
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Actual stock additions, deductions and adjustments
                  </p>
                </div>
              </div>

              <button
                onClick={fetchDetails}
                disabled={loading}
                title="Refresh history"
                className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Movement Type</th>
                    <th className="px-5 py-4">Quantity</th>
                    <th className="px-5 py-4">Previous Stock</th>
                    <th className="px-5 py-4">New Stock</th>
                    <th className="px-5 py-4">Reason</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {movements.map((movement) => {
                    const isAddition = [
                      "INITIAL_STOCK",
                      "STOCK_IN",
                      "RETURN",
                    ].includes(movement.movement_type);

                    return (
                      <tr
                        key={movement.id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            {isAddition ? (
                              <ArrowDownToLine
                                size={17}
                                className="text-green-600"
                              />
                            ) : (
                              <ArrowUpFromLine
                                size={17}
                                className="text-red-600"
                              />
                            )}

                            <span
                              className={`text-sm font-semibold ${
                                isAddition
                                  ? "text-green-700"
                                  : "text-red-600"
                              }`}
                            >
                              {movementLabels[movement.movement_type] ||
                                movement.movement_type}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm font-bold text-gray-800">
                          {isAddition ? "+" : "-"}
                          {movement.quantity}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {movement.previous_quantity}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {movement.new_quantity}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {movement.reason || "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-500">
                          {formatDate(movement.created_at)}
                        </td>
                      </tr>
                    );
                  })}

                  {movements.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-5 py-10 text-center text-sm text-gray-500"
                      >
                        No stock movements recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {showAdjustment && item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleAdjustment}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Adjust Inventory
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {product.name || product.title || "Selected product"}
                </p>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={closeAdjustment}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">
                Current Available Stock
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {available} units
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Adjustment Type
              </label>
              <select
                value={type}
                onChange={(e) => {
                  const nextType = e.target.value;
                  setType(nextType);
                  setQuantity("");
                  setReason(
                    nextType === "Stock In"
                      ? "Purchase Received"
                      : nextType === "Stock Out"
                        ? "Damaged Stock"
                        : "Physical Count Correction"
                  );
                }}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
              >
                <option>Stock In</option>
                <option>Stock Out</option>
                <option>Adjust Physical Count</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                {type === "Adjust Physical Count"
                  ? "New Physical Quantity"
                  : "Quantity"}
              </label>
              <input
                type="number"
                min={type === "Adjust Physical Count" ? "0" : "1"}
                step="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Enter quantity"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
              />
              {type === "Adjust Physical Count" && (
                <p className="mt-1 text-xs text-gray-400">
                  Enter the actual physical stock count, not the difference.
                </p>
              )}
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
                {type === "Stock In" ? (
                  <>
                    <option>Purchase Received</option>
                    <option>New Stock</option>
                    <option>Customer Return</option>
                  </>
                ) : type === "Stock Out" ? (
                  <>
                    <option>Damaged Stock</option>
                    <option>Lost Stock</option>
                    <option>Order Fulfilled</option>
                    <option>Manual Correction</option>
                  </>
                ) : (
                  <option>Physical Count Correction</option>
                )}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={closeAdjustment}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700"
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
                Save Adjustment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}