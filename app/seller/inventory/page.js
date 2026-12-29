
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Package,
  Boxes,
  AlertTriangle,
  XCircle,
  Search,
  Plus,
  Minus,
  X,
  RefreshCw,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "../../../lib/api";

// ---------------------------------------
// HELPERS
// ---------------------------------------

function getList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  return [];
}

function getProductName(item) {
  return (
    item.product_detail?.name ||
    item.product_name ||
    "Unnamed Product"
  );
}

function getProductSku(item) {
  return (
    item.variant_detail?.sku ||
    item.product_detail?.sku ||
    item.sku ||
    "—"
  );
}

function getStockStatus(item) {
  const status = String(item.stock_status || "").toUpperCase();

  if (item.is_out_of_stock || status === "OUT_OF_STOCK") {
    return "Out of Stock";
  }

  if (item.is_low_stock || status === "LOW_STOCK") {
    return "Low Stock";
  }

  if (status === "INACTIVE" || item.is_active === false) {
    return "Inactive";
  }

  if (status === "UNTRACKED" || item.track_inventory === false) {
    return "Untracked";
  }

  if (status === "IN_STOCK" || item.is_in_stock) {
    return "In Stock";
  }

  const available = Number(
    item.available_quantity ?? item.quantity ?? 0
  );

  const threshold = Number(item.low_stock_threshold ?? 0);

  if (available <= 0) return "Out of Stock";
  if (available <= threshold) return "Low Stock";

  return "In Stock";
}

function StockBadge({ item }) {
  const status = getStockStatus(item);

  const styles = {
    "In Stock": "bg-green-50 text-green-600",
    "Low Stock": "bg-orange-50 text-orange-600",
    "Out of Stock": "bg-red-50 text-red-600",
    Inactive: "bg-gray-100 text-gray-500",
    Untracked: "bg-blue-50 text-blue-600",
  };

  return (
    <span
      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ${
        styles[status] || styles.Inactive
      }`}
    >
      {status}
    </span>
  );
}

// ---------------------------------------
// MAIN PAGE
// ---------------------------------------

export default function SellerInventoryPage() {
  const [inventory, setInventory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [selectedItem, setSelectedItem] = useState(null);

  const [adjustment, setAdjustment] = useState({
    type: "add",
    quantity: "",
    note: "",
  });

  // ---------------------------------------
  // FETCH INVENTORY
  // ---------------------------------------

  const fetchInventory = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setLoadError("");

      const response = await apiRequest(
        "vendor/inventory/?page_size=100",
        {
          method: "GET",
          authenticated: true,
        }
      );

      const inventoryList = getList(response);
      const hydratedInventory = await Promise.all(inventoryList.map(async (item) => {
        try {
          const master = await apiRequest(
            `vendor/offers/masters/${item.product_id}/`,
            { method: "GET", authenticated: true }
          );
          return {
            ...item,
            product_detail: master,
            product_name: master?.name || "Catalog product",
          };
        } catch {
          return { ...item, product_name: "Catalog product" };
        }
      }));

      setInventory(hydratedInventory);
    } catch (error) {
      console.error("Inventory loading failed:", error);

      setLoadError(
        error.status === 403
          ? "You do not currently have permission to access inventory management. The inventory API requires the an active vendor OWNER membership."
          : error.status === 401
            ? "Your session has expired. Please log in again."
            : error.message || "Unable to load inventory."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  // ---------------------------------------
  // STATISTICS
  // ---------------------------------------

  const stats = useMemo(() => {
    return {
      total: inventory.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      ),

      inStock: inventory.filter(
        (item) => getStockStatus(item) === "In Stock"
      ).length,

      lowStock: inventory.filter(
        (item) => getStockStatus(item) === "Low Stock"
      ).length,

      outOfStock: inventory.filter(
        (item) => getStockStatus(item) === "Out of Stock"
      ).length,
    };
  }, [inventory]);

  // ---------------------------------------
  // SEARCH AND FILTER
  // ---------------------------------------

  const filteredInventory = useMemo(() => {
    const query = search.trim().toLowerCase();

    return inventory.filter((item) => {
      const name = getProductName(item).toLowerCase();
      const sku = getProductSku(item).toLowerCase();

      const matchesSearch =
        !query ||
        name.includes(query) ||
        sku.includes(query);

      const status = getStockStatus(item);

      const matchesFilter =
        filter === "All" || status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [inventory, search, filter]);

  // ---------------------------------------
  // OPEN ADJUSTMENT MODAL
  // ---------------------------------------

  const openAdjustment = (item, type) => {
    setSelectedItem(item);

    setAdjustment({
      type,
      quantity: "",
      note: "",
    });

    setMessage("");
  };

  const closeAdjustment = () => {
    if (submitting) return;

    setSelectedItem(null);
    setMessage("");
  };

  // ---------------------------------------
  // STOCK IN / STOCK OUT
  // ---------------------------------------

  const handleAdjustment = async (event) => {
    event.preventDefault();

    if (!selectedItem || submitting) return;

    setMessage("");

    const quantity = Number(adjustment.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setMessageType("error");
      setMessage("Please enter a valid positive whole number.");
      return;
    }

    const currentStock = Number(selectedItem.quantity || 0);

    if (
      adjustment.type === "remove" &&
      quantity > currentStock
    ) {
      setMessageType("error");
      setMessage("Stock cannot be reduced below zero.");
      return;
    }

    try {
      setSubmitting(true);

      const isStockIn = adjustment.type === "add";

      const endpoint = isStockIn
        ? `vendor/inventory/${selectedItem.id}/stock-in/`
        : `vendor/inventory/${selectedItem.id}/stock-out/`;

      const payload = {
        quantity,
        reason: adjustment.note.trim(),
      };

      await apiRequest(endpoint, {
        method: "POST",
        authenticated: true,
        body: payload,
      });

      setMessageType("success");
      setMessage(
        isStockIn
          ? "Stock added successfully."
          : "Stock removed successfully."
      );

      // Fetch latest server-side inventory values.
      await fetchInventory(true);

      setSelectedItem(null);
      setMessage("");
    } catch (error) {
      console.error("Stock adjustment failed:", error);

      setMessageType("error");
      setMessage(
        error.message || "Unable to update stock. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------------------------------
  // STAT CARDS
  // ---------------------------------------

  const statCards = [
    {
      title: "Total Stock Units",
      value: stats.total,
      icon: Boxes,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "In Stock",
      value: stats.inStock,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Low Stock",
      value: stats.lowStock,
      icon: AlertTriangle,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Out of Stock",
      value: stats.outOfStock,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  // ---------------------------------------
  // LOADING SCREEN
  // ---------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <Loader2 size={32} className="animate-spin text-red-600" />

        <p className="text-sm font-semibold text-gray-600">
          Loading inventory...
        </p>
      </div>
    );
  }

  // ---------------------------------------
  // PAGE UI
  // ---------------------------------------

  return (
    <div className="space-y-7">
      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs text-gray-400">
            Seller / Inventory
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-gray-900">
            Inventory Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Track stock levels and manage product availability.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchInventory(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh Inventory"}
        </button>
      </div>

      {/* API ERROR */}

      {loadError && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4">
          <AlertCircle
            size={20}
            className="shrink-0 text-red-600"
          />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-red-800">
              Inventory could not be loaded
            </p>

            <p className="mt-1 text-xs text-red-700">
              {loadError}
            </p>

            <button
              type="button"
              onClick={() => fetchInventory()}
              className="mt-3 text-xs font-bold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* STATISTICS */}

      {!loadError && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div
                    className={`w-fit rounded-xl p-3 ${stat.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <p className="mt-4 text-xs font-medium text-gray-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-1 text-2xl font-extrabold text-gray-900">
                    {stat.value}
                  </h2>
                </div>
              );
            })}
          </div>

          {/* LOW STOCK ALERT */}

          {stats.lowStock + stats.outOfStock > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-orange-100 bg-orange-50 p-4">
              <AlertTriangle
                size={20}
                className="shrink-0 text-orange-600"
              />

              <div>
                <p className="text-sm font-bold text-orange-800">
                  Inventory Attention Required
                </p>

                <p className="mt-1 text-xs text-orange-700">
                  {stats.lowStock + stats.outOfStock} inventory
                  records need attention. Check the stock overview
                  below.
                </p>
              </div>
            </div>
          )}

          {/* INVENTORY TABLE */}

          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            {/* FILTERS */}

            <div className="flex flex-col gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  Stock Overview
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  {filteredInventory.length} inventory records found
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 sm:w-64">
                  <Search size={16} className="text-gray-400" />

                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search products or SKU..."
                    className="w-full bg-transparent text-xs outline-none"
                  />
                </div>

                <select
                  value={filter}
                  onChange={(event) =>
                    setFilter(event.target.value)
                  }
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-semibold text-gray-600 outline-none"
                >
                  <option value="All">All Stock Status</option>
                  <option value="In Stock">In Stock</option>
                  <option value="Low Stock">Low Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Untracked">Untracked</option>
                </select>
              </div>
            </div>

            {/* TABLE */}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">SKU</th>
                    <th className="px-5 py-4">Available</th>
                    <th className="px-5 py-4">On Hand</th>
                    <th className="px-5 py-4">Reserved</th>
                    <th className="px-5 py-4">Threshold</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Adjust Stock</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredInventory.length > 0 ? (
                    filteredInventory.map((item) => {
                      const status = getStockStatus(item);

                      return (
                        <tr
                          key={item.id}
                          className="text-xs text-gray-600 hover:bg-gray-50"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
                                <Package size={18} />
                              </div>

                              <div>
                                <p className="font-bold text-gray-800">
                                  {getProductName(item)}
                                </p>

                                {item.variant_detail && (
                                  <p className="mt-1 text-[10px] text-gray-400">
                                    Variant inventory
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            {getProductSku(item)}
                          </td>

                          <td className="px-5 py-4 font-bold text-gray-800">
                            {item.available_quantity ?? "—"}
                          </td>

                          <td className="px-5 py-4">
                            {item.quantity ?? "—"}
                          </td>

                          <td className="px-5 py-4">
                            {item.reserved_quantity ?? "—"}
                          </td>

                          <td className="px-5 py-4">
                            {item.low_stock_threshold ?? "—"}
                          </td>

                          <td className="px-5 py-4">
                            <StockBadge item={item} />
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  openAdjustment(item, "add")
                                }
                                disabled={
                                  !item.is_active ||
                                  item.track_inventory === false
                                }
                                title="Add stock"
                                className="rounded-lg border border-green-200 p-2 text-green-600 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  openAdjustment(item, "remove")
                                }
                                disabled={
                                  !item.is_active ||
                                  item.track_inventory === false ||
                                  Number(item.quantity || 0) <= 0
                                }
                                title="Remove stock"
                                className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Minus size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-5 py-14 text-center"
                      >
                        <Package
                          size={30}
                          className="mx-auto text-gray-300"
                        />

                        <p className="mt-3 text-sm font-semibold text-gray-500">
                          {inventory.length === 0
                            ? "No inventory records found."
                            : "No inventory items match your search."}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {inventory.length === 0
                            ? "Inventory records will appear here once they are initialized."
                            : "Try changing your search or stock status filter."}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-gray-100 px-5 py-3">
              <p className="text-[10px] text-gray-400">
                Showing up to 100 inventory records from the API.
              </p>
            </div>
          </div>
        </>
      )}

      {/* STOCK ADJUSTMENT MODAL */}

      {selectedItem && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeAdjustment();
            }
          }}
        >
          <form
            onSubmit={handleAdjustment}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div
                className={`rounded-xl p-3 ${
                  adjustment.type === "add"
                    ? "bg-green-50 text-green-600"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {adjustment.type === "add" ? (
                  <Plus size={20} />
                ) : (
                  <Minus size={20} />
                )}
              </div>

              <button
                type="button"
                onClick={closeAdjustment}
                disabled={submitting}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 disabled:opacity-40"
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              {adjustment.type === "add"
                ? "Add Stock"
                : "Remove Stock"}
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              {getProductName(selectedItem)}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-gray-50 p-3">
                <p className="text-[10px] text-gray-400">
                  Current On Hand
                </p>

                <p className="mt-1 text-lg font-extrabold text-gray-800">
                  {selectedItem.quantity}
                </p>
              </div>

              <div className="rounded-xl bg-gray-50 p-3">
                <p className="text-[10px] text-gray-400">
                  Available Stock
                </p>

                <p className="mt-1 text-lg font-extrabold text-gray-800">
                  {selectedItem.available_quantity}
                </p>
              </div>
            </div>

            <label className="mt-6 block text-xs font-bold text-gray-700">
              Quantity *
            </label>

            <input
              type="number"
              min="1"
              step="1"
              required
              autoFocus
              value={adjustment.quantity}
              onChange={(event) =>
                setAdjustment((previous) => ({
                  ...previous,
                  quantity: event.target.value,
                }))
              }
              placeholder="Enter quantity"
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
            />

            <label className="mt-4 block text-xs font-bold text-gray-700">
              Reason / Note (Optional)
            </label>

            <textarea
              rows={3}
              maxLength={255}
              value={adjustment.note}
              onChange={(event) =>
                setAdjustment((previous) => ({
                  ...previous,
                  note: event.target.value,
                }))
              }
              placeholder="Reason for stock adjustment..."
              className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
            />

            {message && (
              <div
                role="alert"
                className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-600"
              >
                {message}
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={closeAdjustment}
                disabled={submitting}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-xs font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                  adjustment.type === "add"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {submitting && (
                  <Loader2 size={14} className="animate-spin" />
                )}

                {submitting
                  ? "Updating..."
                  : "Confirm Adjustment"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
