
"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  Warehouse,
  Boxes,
  Plus,
  Minus,
  Clock,
  X,
  Save,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
} from "lucide-react";

const inventoryData = [
  {
    id: "1",
    name: "Premium Oversized T-Shirt",
    sku: "STY-TS-001",
    category: "Men's Clothing",
    warehouse: "Main Warehouse",
    available: 45,
    reserved: 5,
    reorderLevel: 10,
    location: "Rack A-01",
    description: "Premium cotton oversized t-shirt.",
    movements: [
      { id: 1, type: "Stock In", quantity: 30, reason: "Purchase Received", date: "26 Dec 2026" },
      { id: 2, type: "Stock Out", quantity: 10, reason: "Order Fulfilled", date: "25 Dec 2026" },
      { id: 3, type: "Stock In", quantity: 25, reason: "New Stock", date: "22 Dec 2026" },
    ],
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
    location: "Rack B-02",
    description: "Classic denim jacket for everyday styling.",
    movements: [
      { id: 1, type: "Stock In", quantity: 15, reason: "Purchase Received", date: "26 Dec 2026" },
      { id: 2, type: "Stock Out", quantity: 7, reason: "Order Fulfilled", date: "24 Dec 2026" },
    ],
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
    location: "Rack C-01",
    description: "Minimal white sneakers with a clean design.",
    movements: [
      { id: 1, type: "Stock Out", quantity: 10, reason: "Order Fulfilled", date: "25 Dec 2026" },
      { id: 2, type: "Stock Out", quantity: 5, reason: "Damaged Stock", date: "23 Dec 2026" },
    ],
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
    location: "Rack D-04",
    description: "Slim fit formal shirt.",
    movements: [
      { id: 1, type: "Stock In", quantity: 12, reason: "Purchase Received", date: "25 Dec 2026" },
      { id: 2, type: "Stock Out", quantity: 7, reason: "Order Fulfilled", date: "24 Dec 2026" },
    ],
  },
];

const getStatus = (stock, reorder) => {
  if (stock === 0) return "Out of Stock";
  if (stock <= reorder) return "Low Stock";
  return "In Stock";
};

export default function InventoryDetailsPage() {
  const params = useParams();
  const id = String(params?.id || "");

  const found = inventoryData.find((item) => item.id === id);
  const [item, setItem] = useState(found || inventoryData[0]);
  const [showAdjustment, setShowAdjustment] = useState(false);
  const [type, setType] = useState("Stock In");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("Purchase Received");

  const status = getStatus(item.available, item.reorderLevel);

  const handleAdjustment = (e) => {
    e.preventDefault();
    const amount = Number(quantity);

    if (!amount || amount < 1) return;

    if (type === "Stock Out" && amount > item.available) {
      alert("Stock Out quantity cannot exceed available stock.");
      return;
    }

    const updatedStock =
      type === "Stock In"
        ? item.available + amount
        : item.available - amount;

    const movement = {
      id: Date.now(),
      type,
      quantity: amount,
      reason,
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setItem((prev) => ({
      ...prev,
      available: updatedStock,
      movements: [movement, ...prev.movements],
    }));

    setShowAdjustment(false);
    setQuantity("");
    alert("Inventory updated in preview mode.");
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div>
        <Link href="/admin/inventory" className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600">
          <ArrowLeft size={16} /> Back to Inventory
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Inventory Details</h1>
            <p className="mt-1 text-sm text-gray-500">View stock information and inventory movement history.</p>
          </div>

          <button
            onClick={() => {
              setType("Stock In");
              setShowAdjustment(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={17} /> Adjust Stock
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm font-semibold text-amber-800">Preview Mode</p>
        <p className="mt-1 text-xs text-amber-700">
          Stock adjustments and movement history are temporary frontend data.
          They are not saved to the backend.
        </p>
      </div>

      {!found && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No sample record exists for ID {id}. Showing a sample inventory record instead.
        </div>
      )}

      {/* Product Header */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Package size={38} strokeWidth={1.5} />
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">{item.name}</h2>
            <p className="mt-1 text-sm text-gray-500">{item.sku} · {item.category}</p>
            <p className="mt-2 text-sm text-gray-600">{item.description}</p>
          </div>

          <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
            status === "In Stock"
              ? "bg-green-50 text-green-700"
              : status === "Low Stock"
              ? "bg-amber-50 text-amber-700"
              : "bg-red-50 text-red-600"
          }`}>
            {status}
          </span>
        </div>
      </section>

      {/* Stock Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Available Stock</p>
            <Package size={20} className="text-blue-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{item.available}</p>
          <p className="mt-1 text-xs text-gray-400">Units available</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Reserved Stock</p>
            <Boxes size={20} className="text-purple-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{item.reserved}</p>
          <p className="mt-1 text-xs text-gray-400">Units reserved for orders</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Stock</p>
            <Warehouse size={20} className="text-green-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{item.available + item.reserved}</p>
          <p className="mt-1 text-xs text-gray-400">Available + reserved</p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Reorder Level</p>
            <AlertTriangle size={20} className="text-amber-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">{item.reorderLevel}</p>
          <p className="mt-1 text-xs text-gray-400">Minimum stock threshold</p>
        </div>
      </div>

      {/* Warehouse Information */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <Warehouse size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Warehouse Information</h2>
            <p className="text-xs text-gray-500">Product storage location</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs text-gray-500">Warehouse</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">{item.warehouse}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Storage Location</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">{item.location}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Inventory Status</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">{status}</p>
          </div>
        </div>
      </section>

      {/* Stock Movement History */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gray-100 p-2.5 text-gray-600">
              <Clock size={20} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Stock Movement History</h2>
              <p className="mt-1 text-xs text-gray-500">Record of stock additions and deductions</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Movement Type</th>
                <th className="px-5 py-4">Quantity</th>
                <th className="px-5 py-4">Reason</th>
                <th className="px-5 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {item.movements.map((movement) => (
                <tr key={movement.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      {movement.type === "Stock In" ? (
                        <ArrowDownToLine size={17} className="text-green-600" />
                      ) : (
                        <ArrowUpFromLine size={17} className="text-red-600" />
                      )}
                      <span className={`text-sm font-semibold ${
                        movement.type === "Stock In" ? "text-green-700" : "text-red-600"
                      }`}>
                        {movement.type}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm font-bold text-gray-800">
                    {movement.type === "Stock In" ? "+" : "-"}{movement.quantity}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{movement.reason}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{movement.date}</td>
                </tr>
              ))}
              {item.movements.length === 0 && (
                <tr><td colSpan="4" className="px-5 py-10 text-center text-sm text-gray-500">No stock movements recorded.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Adjustment Modal */}
      {showAdjustment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleAdjustment} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Adjust Inventory</h3>
                <p className="mt-1 text-xs text-gray-500">{item.name}</p>
              </div>
              <button type="button" onClick={() => setShowAdjustment(false)} className="text-gray-400 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Current Available Stock</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">{item.available} units</p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Adjustment Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400">
                <option>Stock In</option>
                <option>Stock Out</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Quantity</label>
              <input type="number" min="1" required value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Enter quantity" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400" />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Reason</label>
              <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400">
                <option>Purchase Received</option>
                <option>New Stock</option>
                <option>Order Fulfilled</option>
                <option>Damaged Stock</option>
                <option>Lost Stock</option>
                <option>Manual Correction</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowAdjustment(false)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
                Save Adjustment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
