
"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Layers3,
  CheckCircle2,
  Package,
  AlertTriangle,
  Eye,
} from "lucide-react";

const initialVariants = [
  {
    id: 1,
    product: "Oversized Cotton Tee",
    sku: "STY-TEE-BLK-M",
    size: "M",
    color: "Black",
    colorCode: "#171717",
    price: 1499,
    stock: 28,
    status: "Active",
  },
  {
    id: 2,
    product: "Oversized Cotton Tee",
    sku: "STY-TEE-WHT-L",
    size: "L",
    color: "White",
    colorCode: "#FFFFFF",
    price: 1499,
    stock: 34,
    status: "Active",
  },
  {
    id: 3,
    product: "Classic Denim Jacket",
    sku: "STY-JKT-BLU-M",
    size: "M",
    color: "Blue",
    colorCode: "#2563EB",
    price: 2899,
    stock: 12,
    status: "Active",
  },
  {
    id: 4,
    product: "Relaxed Fit Hoodie",
    sku: "STY-HDY-GRY-L",
    size: "L",
    color: "Grey",
    colorCode: "#9CA3AF",
    price: 1999,
    stock: 4,
    status: "Active",
  },
  {
    id: 5,
    product: "Straight Fit Jeans",
    sku: "STY-JNS-BLK-32",
    size: "32",
    color: "Black",
    colorCode: "#171717",
    price: 1799,
    stock: 0,
    status: "Inactive",
  },
];

const emptyForm = {
  product: "",
  sku: "",
  size: "",
  color: "",
  colorCode: "#000000",
  price: "",
  stock: "",
  status: "Active",
};

export default function VariantsPage() {
  const [variants, setVariants] = useState(initialVariants);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredVariants = useMemo(() => {
    return variants.filter((variant) => {
      const query = search.toLowerCase();

      const matchesSearch =
        variant.product.toLowerCase().includes(query) ||
        variant.sku.toLowerCase().includes(query) ||
        variant.color.toLowerCase().includes(query) ||
        variant.size.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || variant.status === statusFilter;

      const matchesStock =
        stockFilter === "All" ||
        (stockFilter === "In Stock" && variant.stock > 10) ||
        (stockFilter === "Low Stock" &&
          variant.stock > 0 &&
          variant.stock <= 10) ||
        (stockFilter === "Out of Stock" && variant.stock === 0);

      return matchesSearch && matchesStatus && matchesStock;
    });
  }, [variants, search, statusFilter, stockFilter]);

  const activeCount = variants.filter(
    (variant) => variant.status === "Active"
  ).length;

  const lowStockCount = variants.filter(
    (variant) => variant.stock > 0 && variant.stock <= 10
  ).length;

  const openAddModal = () => {
    setEditingVariant(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (variant) => {
    setEditingVariant(variant);
    setForm({
      product: variant.product,
      sku: variant.sku,
      size: variant.size,
      color: variant.color,
      colorCode: variant.colorCode,
      price: String(variant.price),
      stock: String(variant.stock),
      status: variant.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const duplicate = variants.some(
      (variant) =>
        variant.sku.toLowerCase() === form.sku.trim().toLowerCase() &&
        variant.id !== editingVariant?.id
    );

    if (duplicate) {
      alert("This variant SKU already exists.");
      return;
    }

    const variantData = {
      ...form,
      product: form.product.trim(),
      sku: form.sku.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
    };

    if (editingVariant) {
      setVariants((prev) =>
        prev.map((variant) =>
          variant.id === editingVariant.id
            ? { ...variant, ...variantData }
            : variant
        )
      );
    } else {
      setVariants((prev) => [
        ...prev,
        { id: Date.now(), ...variantData },
      ]);
    }

    setModalOpen(false);
    setEditingVariant(null);
    setForm(emptyForm);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this product variant?")) return;

    setVariants((prev) => prev.filter((variant) => variant.id !== id));
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / CATALOG / VARIANTS
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Product Variants
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage product variations, sizes, colors, pricing and stock.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus size={18} />
          Add Variant
        </button>
      </div>

      {/* Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <strong>Preview mode:</strong> Variant records are sample data.
        Changes are not persisted to the backend.
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Total Variants",
            value: variants.length,
            icon: Layers3,
            color: "bg-red-50 text-red-600",
          },
          {
            title: "Active Variants",
            value: activeCount,
            icon: CheckCircle2,
            color: "bg-green-50 text-green-600",
          },
          {
            title: "Low Stock Variants",
            value: lowStockCount,
            icon: AlertTriangle,
            color: "bg-amber-50 text-amber-600",
          },
          {
            title: "Out of Stock",
            value: variants.filter((v) => v.stock === 0).length,
            icon: Package,
            color: "bg-blue-50 text-blue-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {item.title}
                </p>
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={21} />
                </div>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-gray-900">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Variants Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Product Variants
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredVariants.length} variants found
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search variants..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-red-400"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-red-400"
            >
              <option value="All">All Stock</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Product</th>
                <th className="px-5 py-4 font-semibold">Variant SKU</th>
                <th className="px-5 py-4 font-semibold">Size</th>
                <th className="px-5 py-4 font-semibold">Color</th>
                <th className="px-5 py-4 font-semibold">Price</th>
                <th className="px-5 py-4 font-semibold">Stock</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredVariants.map((variant) => (
                <tr key={variant.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                    {variant.product}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {variant.sku}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {variant.size}
                  </td>

                  <td className="px-5 py-4">
                    <span className="flex items-center gap-2 text-sm text-gray-600">
                      <span
                        className="h-5 w-5 rounded-full border border-gray-200"
                        style={{ backgroundColor: variant.colorCode }}
                      />
                      {variant.color}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                    ₹{variant.price.toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`text-sm font-semibold ${
                        variant.stock === 0
                          ? "text-red-600"
                          : variant.stock <= 10
                            ? "text-amber-600"
                            : "text-gray-700"
                      }`}
                    >
                      {variant.stock}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        variant.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {variant.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        aria-label="View variant"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(variant)}
                        aria-label="Edit variant"
                        className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(variant.id)}
                        aria-label="Delete variant"
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredVariants.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center">
                    <Layers3
                      size={30}
                      className="mx-auto mb-3 text-gray-300"
                    />
                    <p className="font-semibold text-gray-700">
                      No variants found
                    </p>
                    <p className="mt-1 text-sm text-gray-400">
                      Try another search or add a new variant.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingVariant ? "Edit Variant" : "Add New Variant"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Configure product variation details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Product Name
                </label>
                <input
                  required
                  value={form.product}
                  onChange={(e) =>
                    setForm({ ...form, product: e.target.value })
                  }
                  placeholder="e.g. Oversized Cotton Tee"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Variant SKU
                </label>
                <input
                  required
                  value={form.sku}
                  onChange={(e) =>
                    setForm({ ...form, sku: e.target.value })
                  }
                  placeholder="STY-TEE-BLK-M"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Size
                  </label>
                  <select
                    required
                    value={form.size}
                    onChange={(e) =>
                      setForm({ ...form, size: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                  >
                    <option value="">Select Size</option>
                    {["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36", "Free Size"].map(
                      (size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Color
                  </label>
                  <input
                    required
                    value={form.color}
                    onChange={(e) =>
                      setForm({ ...form, color: e.target.value })
                    }
                    placeholder="e.g. Black"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Color Code
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={form.colorCode}
                    onChange={(e) =>
                      setForm({ ...form, colorCode: e.target.value })
                    }
                    className="h-12 w-16 cursor-pointer rounded-lg border border-gray-200 p-1"
                  />
                  <span className="text-sm text-gray-500">
                    {form.colorCode}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Price (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="1499"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Stock Quantity
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    placeholder="50"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  {editingVariant ? "Save Changes" : "Create Variant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Variant Details Modal */}
      {selectedVariant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedVariant(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Variant Details
              </h2>
              <button
                type="button"
                onClick={() => setSelectedVariant(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <h3 className="text-lg font-bold text-gray-900">
              {selectedVariant.product}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {selectedVariant.sku}
            </p>

            <div className="mt-5 space-y-3">
              {[
                ["Size", selectedVariant.size],
                ["Color", selectedVariant.color],
                ["Price", `₹${selectedVariant.price.toLocaleString("en-IN")}`],
                ["Stock", selectedVariant.stock],
                ["Status", selectedVariant.status],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between border-b border-gray-100 pb-3 text-sm"
                >
                  <span className="text-gray-500">{label}</span>
                  <span className="font-semibold text-gray-900">{value}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSelectedVariant(null)}
              className="mt-5 w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
