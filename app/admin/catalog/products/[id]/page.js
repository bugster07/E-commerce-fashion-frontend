
"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  IndianRupee,
  Layers,
  Image as ImageIcon,
  Pencil,
  Save,
  X,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const initialProducts = [
  {
    id: "1",
    name: "Premium Oversized T-Shirt",
    sku: "STY-TS-001",
    category: "Men's Clothing",
    brand: "Styla Originals",
    price: 1299,
    comparePrice: 1799,
    stock: 45,
    status: "Active",
    description:
      "A premium oversized cotton t-shirt designed for everyday comfort and effortless style.",
    material: "100% Cotton",
    color: "Black",
    sizes: ["S", "M", "L", "XL"],
    image: "",
    createdAt: "20 Dec 2026",
  },
  {
    id: "2",
    name: "Classic Denim Jacket",
    sku: "STY-JK-002",
    category: "Men's Clothing",
    brand: "Urban Edge",
    price: 2499,
    comparePrice: 2999,
    stock: 8,
    status: "Active",
    description: "A classic denim jacket for everyday styling.",
    material: "Denim",
    color: "Blue",
    sizes: ["M", "L", "XL"],
    image: "",
    createdAt: "18 Dec 2026",
  },
  {
    id: "3",
    name: "Minimal White Sneakers",
    sku: "STY-SN-003",
    category: "Footwear",
    brand: "Styla Originals",
    price: 1999,
    comparePrice: 2499,
    stock: 0,
    status: "Inactive",
    description: "Minimal white sneakers with a clean and versatile design.",
    material: "Synthetic Leather",
    color: "White",
    sizes: ["7", "8", "9", "10"],
    image: "",
    createdAt: "15 Dec 2026",
  },
];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id;

  const product =
    initialProducts.find((item) => item.id === String(productId)) ||
    initialProducts[0];

  const [formData, setFormData] = useState({ ...product });
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();

    // Demo only: changes are stored in local component state.
    setIsEditing(false);
    alert("Product updated in preview mode!");
  };

  const handleDelete = () => {
    // Demo only: no backend deletion is performed.
    setShowDeleteModal(false);
    router.push("/admin/catalog/products");
  };

  const stockStatus =
    formData.stock === 0
      ? "Out of Stock"
      : formData.stock <= 10
      ? "Low Stock"
      : "In Stock";

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/catalog/products"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-red-600"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Product Details
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage product information.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isEditing ? (
            <>
              <button
                onClick={() => {
                  setFormData({ ...product });
                  setIsEditing(false);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                onClick={handleSave}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Save size={16} />
                Save Changes
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 size={16} />
                Delete
              </button>

              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                <Pencil size={16} />
                Edit Product
              </button>
            </>
          )}
        </div>
      </div>

      {/* Demo Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <AlertCircle size={19} className="mt-0.5 shrink-0 text-amber-600" />
        <div>
          <p className="text-sm font-semibold text-amber-800">
            Preview Mode
          </p>
          <p className="mt-1 text-xs text-amber-700">
            This page currently uses sample data. Changes are not saved to a
            backend or database.
          </p>
        </div>
      </div>

      {/* Product Overview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-bold text-gray-900">Product Image</h2>
            <ImageIcon size={19} className="text-gray-400" />
          </div>

          <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-100">
            {formData.image ? (
              <img
                src={formData.image}
                alt={formData.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-400">
                <Package size={55} strokeWidth={1.2} />
                <span className="text-sm">No product image</span>
              </div>
            )}
          </div>

          {isEditing && (
            <div className="mt-4">
              <label className={labelClass}>Image URL</label>
              <input
                value={formData.image}
                onChange={(e) => updateField("image", e.target.value)}
                placeholder="Enter image URL"
                className={inputClass}
              />
            </div>
          )}

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Product Status</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  formData.status === "Active"
                    ? "bg-green-50 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {formData.status}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Stock Status</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  stockStatus === "In Stock"
                    ? "bg-green-50 text-green-700"
                    : stockStatus === "Low Stock"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {stockStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Product Information */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <Package size={20} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Basic Information</h2>
              <p className="text-xs text-gray-500">
                Product name, description and classification
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className={labelClass}>Product Name</label>
              <input
                disabled={!isEditing}
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>SKU</label>
                <input
                  disabled={!isEditing}
                  value={formData.sku}
                  onChange={(e) => updateField("sku", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Brand</label>
                <input
                  disabled={!isEditing}
                  value={formData.brand}
                  onChange={(e) => updateField("brand", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Category</label>
                <input
                  disabled={!isEditing}
                  value={formData.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Material</label>
                <input
                  disabled={!isEditing}
                  value={formData.material}
                  onChange={(e) => updateField("material", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Color</label>
                <input
                  disabled={!isEditing}
                  value={formData.color}
                  onChange={(e) => updateField("color", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <select
                  disabled={!isEditing}
                  value={formData.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className={inputClass}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                disabled={!isEditing}
                rows={4}
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                className={inputClass}
              />
            </div>
          </form>
        </div>
      </div>

      {/* Pricing and Inventory */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-2.5 text-green-600">
              <IndianRupee size={20} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Pricing Details</h2>
              <p className="text-xs text-gray-500">Product pricing information</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Selling Price (₹)</label>
              <input
                type="number"
                disabled={!isEditing}
                value={formData.price}
                onChange={(e) => updateField("price", Number(e.target.value))}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Compare at Price (₹)</label>
              <input
                type="number"
                disabled={!isEditing}
                value={formData.comparePrice}
                onChange={(e) =>
                  updateField("comparePrice", Number(e.target.value))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-gray-50 p-4">
            <p className="text-xs text-gray-500">Current Selling Price</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              ₹{Number(formData.price).toLocaleString("en-IN")}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Layers size={20} />
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Inventory Details</h2>
              <p className="text-xs text-gray-500">Manage available product stock</p>
            </div>
          </div>

          <div>
            <label className={labelClass}>Available Stock</label>
            <input
              type="number"
              min="0"
              disabled={!isEditing}
              value={formData.stock}
              onChange={(e) => updateField("stock", Number(e.target.value))}
              className={inputClass}
            />
          </div>

          <div className="mt-5 rounded-xl bg-gray-50 p-4">
            <p className="text-xs text-gray-500">Current Stock</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {formData.stock} <span className="text-sm font-medium">units</span>
            </p>
          </div>
        </section>
      </div>

      {/* Variants */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-gray-900">Product Variants</h2>
            <p className="mt-1 text-xs text-gray-500">
              Available sizes and product options
            </p>
          </div>

          <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
            {formData.sizes.length} Variants
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {formData.sizes.map((size) => (
            <div
              key={size}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-semibold text-gray-700"
            >
              {size}
              {isEditing && (
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      "sizes",
                      formData.sizes.filter((item) => item !== size)
                    )
                  }
                  className="text-gray-400 hover:text-red-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          ))}
        </div>

        {isEditing && (
          <button
            type="button"
            onClick={() => {
              const newSize = window.prompt("Enter new size or variant:");
              if (newSize?.trim() && !formData.sizes.includes(newSize.trim())) {
                updateField("sizes", [...formData.sizes, newSize.trim()]);
              }
            }}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700"
          >
            <Plus size={16} />
            Add Variant
          </button>
        )}
      </section>

      {/* Product Metadata */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-bold text-gray-900">Additional Information</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gray-500">Product ID</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {productId}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Created At</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {formData.createdAt}
            </p>
          </div>
        </div>
      </section>

      {/* Delete Confirmation */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h3 className="text-lg font-bold text-gray-900">Delete Product?</h3>
            <p className="mt-2 text-sm text-gray-500">
              Are you sure you want to delete this product? This is only a
              preview action and will redirect you to the products list.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
