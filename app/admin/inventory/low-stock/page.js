
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  AlertTriangle,
  Package,
  Plus,
  Eye,
  X,
} from "lucide-react";

const initialItems = [
  { id: "2", name: "Classic Denim Jacket", sku: "STY-JK-002", category: "Men's Clothing", warehouse: "Main Warehouse", stock: 8, reorder: 10 },
  { id: "5", name: "Slim Fit Formal Shirt", sku: "STY-SH-005", category: "Men's Clothing", warehouse: "Delhi Warehouse", stock: 5, reorder: 10 },
  { id: "7", name: "Printed Summer Dress", sku: "STY-DR-007", category: "Women's Clothing", warehouse: "Mumbai Warehouse", stock: 4, reorder: 8 },
  { id: "8", name: "Leather Wallet", sku: "STY-WL-008", category: "Accessories", warehouse: "Main Warehouse", stock: 3, reorder: 6 },
];

export default function LowStockPage() {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState("");

  const filtered = items.filter((item) =>
    `${item.name} ${item.sku}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleRestock = (e) => {
    e.preventDefault();
    const amount = Number(quantity);

    if (!amount || amount < 1) return;

    setItems((prev) =>
      prev
        .map((item) =>
          item.id === selected.id
            ? { ...item, stock: item.stock + amount }
            : item
        )
        .filter((item) => item.stock <= item.reorder)
    );

    setSelected(null);
    setQuantity("");
    alert("Stock updated in preview mode.");
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div>
        <Link href="/admin/inventory" className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600">
          <ArrowLeft size={16} /> Back to Inventory
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Low Stock Products</h1>
            <p className="mt-1 text-sm text-gray-500">Products that have reached or fallen below their reorder level.</p>
          </div>
          <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700">
            {items.length} Products Need Attention
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 text-amber-600" size={20} />
          <div>
            <p className="text-sm font-semibold text-amber-800">Restocking Alert</p>
            <p className="mt-1 text-xs text-amber-700">Review these products and replenish their stock before they run out.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Low Stock Products</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{items.length}</p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Available Units</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{items.reduce((sum, item) => sum + item.stock, 0)}</p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Units Needed to Reorder Level</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">{items.reduce((sum, item) => sum + Math.max(0, item.reorder - item.stock), 0)}</p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">Restocking Required</h2>
            <p className="mt-1 text-xs text-gray-500">{filtered.length} matching products</p>
          </div>
          <div className="relative">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product or SKU..." className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 sm:w-64" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Warehouse</th>
                <th className="px-5 py-4">Available Stock</th>
                <th className="px-5 py-4">Reorder Level</th>
                <th className="px-5 py-4">Required Units</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                    <p className="mt-1 text-xs text-gray-500">{item.sku} · {item.category}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{item.warehouse}</td>
                  <td className="px-5 py-4">
                    <span className="font-bold text-amber-600">{item.stock}</span>
                    <span className="ml-1 text-xs text-gray-400">units</span>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{item.reorder}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-gray-800">{Math.max(0, item.reorder - item.stock)} units</td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/inventory/${item.id}`} title="View details" className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100">
                        <Eye size={16} />
                      </Link>
                      <button onClick={() => setSelected(item)} title="Restock" className="rounded-lg bg-red-600 p-2 text-white hover:bg-red-700">
                        <Plus size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan="6" className="px-5 py-12 text-center text-sm text-gray-500">No low-stock products found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleRestock} className="w-full max-w-md space-y-5 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Restock Product</h3>
                <p className="mt-1 text-xs text-gray-500">{selected.name}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-700"><X size={20} /></button>
            </div>
            <div className="rounded-xl bg-gray-50 p-4 text-sm">
              Current stock: <strong>{selected.stock}</strong> · Reorder level: <strong>{selected.reorder}</strong>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Add Quantity</label>
              <input type="number" min="1" required value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Enter quantity" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400" />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setSelected(null)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700">Cancel</button>
              <button type="submit" className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">Update Stock</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
