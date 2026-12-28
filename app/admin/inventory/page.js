
"use client";

import { useMemo, useState } from "react";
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
  ArrowUpDown,
  Warehouse,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";

const initialInventory = [
  {
    id: "1",
    name: "Premium Oversized T-Shirt",
    sku: "STY-TS-001",
    category: "Men's Clothing",
    warehouse: "Main Warehouse",
    available: 45,
    reserved: 5,
    reorderLevel: 10,
    status: "In Stock",
  },
  {
    id: "2",
    name: "Classic Denim Jacket",
    sku: "STY-JK-002",
    category: "Men's Clothing",
    warehouse: "Main Warehouse",
    available: 8,
    reserved: 2,
    reorderLevel: 10,
    status: "Low Stock",
  },
  {
    id: "3",
    name: "Minimal White Sneakers",
    sku: "STY-SN-003",
    category: "Footwear",
    warehouse: "Delhi Warehouse",
    available: 0,
    reserved: 0,
    reorderLevel: 10,
    status: "Out of Stock",
  },
  {
    id: "4",
    name: "Women's Casual Hoodie",
    sku: "STY-HD-004",
    category: "Women's Clothing",
    warehouse: "Mumbai Warehouse",
    available: 32,
    reserved: 4,
    reorderLevel: 8,
    status: "In Stock",
  },
  {
    id: "5",
    name: "Slim Fit Formal Shirt",
    sku: "STY-SH-005",
    category: "Men's Clothing",
    warehouse: "Delhi Warehouse",
    available: 5,
    reserved: 1,
    reorderLevel: 10,
    status: "Low Stock",
  },
  {
    id: "6",
    name: "Leather Crossbody Bag",
    sku: "STY-BG-006",
    category: "Accessories",
    warehouse: "Main Warehouse",
    available: 0,
    reserved: 0,
    reorderLevel: 5,
    status: "Out of Stock",
  },
];

const getStatus = (available, reorderLevel) => {
  if (available === 0) return "Out of Stock";
  if (available <= reorderLevel) return "Low Stock";
  return "In Stock";
};

const statusStyles = {
  "In Stock": "bg-green-50 text-green-700",
  "Low Stock": "bg-amber-50 text-amber-700",
  "Out of Stock": "bg-red-50 text-red-600",
};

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
  const [inventory, setInventory] = useState(initialInventory);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [warehouseFilter, setWarehouseFilter] = useState("All");
  const [adjustmentItem, setAdjustmentItem] = useState(null);
  const [adjustmentType, setAdjustmentType] = useState("Stock In");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("New Stock");

  const stats = useMemo(() => {
    const totalUnits = inventory.reduce(
      (sum, item) => sum + item.available + item.reserved,
      0
    );

    return {
      totalProducts: inventory.length,
      totalUnits,
      lowStock: inventory.filter(
        (item) => getStatus(item.available, item.reorderLevel) === "Low Stock"
      ).length,
      outOfStock: inventory.filter((item) => item.available === 0).length,
    };
  }, [inventory]);

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      getStatus(item.available, item.reorderLevel) === statusFilter;

    const matchesWarehouse =
      warehouseFilter === "All" || item.warehouse === warehouseFilter;

    return matchesSearch && matchesStatus && matchesWarehouse;
  });

  const openAdjustment = (item, type) => {
    setAdjustmentItem(item);
    setAdjustmentType(type);
    setQuantity("");
    setReason(type === "Stock In" ? "New Stock" : "Damaged Stock");
  };

  const handleAdjustment = (e) => {
    e.preventDefault();

    const amount = Number(quantity);

    if (!amount || amount <= 0) {
      alert("Please enter a valid quantity.");
      return;
    }

    if (
      adjustmentType === "Stock Out" &&
      amount > adjustmentItem.available
    ) {
      alert("Stock Out quantity cannot exceed available stock.");
      return;
    }

    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== adjustmentItem.id) return item;

        const updatedAvailable =
          adjustmentType === "Stock In"
            ? item.available + amount
            : item.available - amount;

        return {
          ...item,
          available: updatedAvailable,
          status: getStatus(updatedAvailable, item.reorderLevel),
        };
      })
    );

    setAdjustmentItem(null);
    setQuantity("");
    alert("Stock adjusted successfully in preview mode.");
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor stock levels and manage inventory across warehouses.
          </p>
        </div>

        <button
          onClick={() => {
            setInventory(initialInventory);
            setSearch("");
            setStatusFilter("All");
            setWarehouseFilter("All");
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Reset Demo Data
        </button>
      </div>

      {/* Demo Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">
          Preview Mode
        </p>
        <p className="mt-1 text-xs text-amber-700">
          Inventory records and stock adjustments use temporary frontend data.
          Changes are not persisted to the database.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          description="Products tracked in inventory"
          icon={Package}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Total Units"
          value={stats.totalUnits}
          description="Available and reserved units"
          icon={Boxes}
          color="bg-purple-50 text-purple-600"
        />
        <StatCard
          title="Low Stock"
          value={stats.lowStock}
          description="Products below reorder level"
          icon={AlertTriangle}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Out of Stock"
          value={stats.outOfStock}
          description="Products with zero available units"
          icon={XCircle}
          color="bg-red-50 text-red-600"
        />
      </div>

      {/* Quick Links */}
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

      {/* Inventory Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-gray-900">Inventory Overview</h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredInventory.length} inventory records found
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
            </select>

            <select
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
            >
              <option value="All">All Warehouses</option>
              <option value="Main Warehouse">Main Warehouse</option>
              <option value="Delhi Warehouse">Delhi Warehouse</option>
              <option value="Mumbai Warehouse">Mumbai Warehouse</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Warehouse</th>
                <th className="px-5 py-4">Available</th>
                <th className="px-5 py-4">Reserved</th>
                <th className="px-5 py-4">Reorder Level</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredInventory.map((item) => {
                const status = getStatus(item.available, item.reorderLevel);

                return (
                  <tr key={item.id} className="transition hover:bg-gray-50/70">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.sku} · {item.category}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Warehouse size={16} className="text-gray-400" />
                        {item.warehouse}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm font-bold text-gray-900">
                        {item.available}
                      </span>
                      <p className="text-xs text-gray-400">units</p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {item.reserved}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {item.reorderLevel}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[status]}`}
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
                          disabled={item.available === 0}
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

              {filteredInventory.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <Package size={35} className="mx-auto text-gray-300" />
                    <p className="mt-3 font-semibold text-gray-700">
                      No inventory records found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Stock Adjustment Modal */}
      {adjustmentItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {adjustmentType}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {adjustmentItem.name}
                </p>
              </div>

              <button
                onClick={() => setAdjustmentItem(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <XCircle size={20} />
              </button>
            </div>

            <form onSubmit={handleAdjustment} className="space-y-4">
              <div className="rounded-xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Current Available Stock</p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {adjustmentItem.available} units
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Adjustment Type
                </label>
                <select
                  value={adjustmentType}
                  onChange={(e) => setAdjustmentType(e.target.value)}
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
                  <option>New Stock</option>
                  <option>Purchase Received</option>
                  <option>Damaged Stock</option>
                  <option>Lost Stock</option>
                  <option>Manual Correction</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustmentItem(null)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white ${
                    adjustmentType === "Stock In"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}
                >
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
