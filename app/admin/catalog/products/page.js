
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
  Eye,
  RefreshCw,
  Star,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const PRODUCTS_API = "catalog/products/";
const CATEGORIES_API = "catalog/categories/";
const BRANDS_API = "catalog/brands/";
const TAX_RATES_API = "catalog/tax-rates/";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";

const emptyForm = {
  name: "",
  sku: "",
  category: "",
  brand: "",
  short_description: "",
  description: "",
  mrp: "",
  selling_price: "",
  tax_rate: "",
  is_tax_inclusive: true,
  is_active: true,
  is_featured: false,
};

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function getList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.results)) return data.data.results;
  return [];
}

function getErrorMessage(error) {
  const data = error?.data;

  if (typeof data === "string") return data;

  if (data && typeof data === "object") {
    return Object.entries(data)
      .map(([key, value]) => {
        const message = Array.isArray(value)
          ? value.join(", ")
          : typeof value === "string"
            ? value
            : JSON.stringify(value);

        return `${key}: ${message}`;
      })
      .join(" | ");
  }

  return error?.message || "Something went wrong. Please try again.";
}

function getProductImage(product) {
  return (
    product?.primary_image?.image ||
    product?.primary_image?.url ||
    product?.images?.find((image) => image.is_primary)?.image ||
    product?.images?.[0]?.image ||
    ""
  );
}

function getProductPrice(product) {
  const pricing = product?.pricing;

  if (pricing?.selling_price != null) {
    return Number(pricing.selling_price);
  }

  if (product?.price_range?.min_price != null) {
    return Number(product.price_range.min_price);
  }

  return 0;
}

function normalizeProduct(product) {
  return {
    ...product,
    displayPrice: getProductPrice(product),
    image: getProductImage(product),
    categoryLabel:
      product.category_name || product.category?.name || "—",
    brandLabel: product.brand_name || product.brand?.name || "—",
  };
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
      <h2 className="mt-4 text-2xl font-bold text-gray-900">{value}</h2>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [taxRates, setTaxRates] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest(
        `${PRODUCTS_API}?page_size=100&ordering=-created_at&currency=INR`
      );

      setProducts(getList(response).map(normalizeProduct));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDropdowns = useCallback(async () => {
    const results = await Promise.allSettled([
      apiRequest(`${CATEGORIES_API}?page_size=100&ordering=name`),
      apiRequest(`${BRANDS_API}?page_size=100&ordering=name`),
      apiRequest(`${TAX_RATES_API}?page_size=100&is_active=true`),
    ]);

    if (results[0].status === "fulfilled") {
      setCategories(getList(results[0].value));
    }

    if (results[1].status === "fulfilled") {
      setBrands(getList(results[1].value));
    }

    if (results[2].status === "fulfilled") {
      setTaxRates(getList(results[2].value));
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchDropdowns();
  }, [fetchProducts, fetchDropdowns]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const query = search.toLowerCase();

      const matchesSearch = [
        product.name,
        product.sku,
        product.categoryLabel,
        product.brandLabel,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && product.is_active) ||
        (statusFilter === "Inactive" && !product.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [products, search, statusFilter]);

  const activeCount = products.filter((p) => p.is_active).length;
  const inactiveCount = products.length - activeCount;
  const featuredCount = products.filter((p) => p.is_featured).length;

  const openAddModal = () => {
    setEditingProduct(null);
    setForm({ ...emptyForm });
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setModalError("");

    setForm({
      name: product.name || "",
      sku: product.sku || "",
      category:
        typeof product.category === "object"
          ? product.category?.id || ""
          : product.category || "",
      brand:
        typeof product.brand === "object"
          ? product.brand?.id || ""
          : product.brand || "",
      short_description: product.short_description || "",
      description: product.description || "",
      mrp: String(product.pricing?.mrp ?? ""),
      selling_price: String(product.pricing?.selling_price ?? ""),
      tax_rate: product.pricing?.tax_rate || "",
      is_tax_inclusive:
        product.pricing?.is_tax_inclusive ?? true,
      is_active: Boolean(product.is_active),
      is_featured: Boolean(product.is_featured),
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingProduct(null);
    setForm({ ...emptyForm });
    setModalError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError("");

    if (!form.name.trim() || !form.sku.trim() || !form.category) {
      setModalError("Please fill in the product name, SKU and category.");
      return;
    }

    const hasPricing =
      form.mrp !== "" || form.selling_price !== "";

    if (hasPricing) {
      const mrp = Number(form.mrp);
      const sellingPrice = Number(form.selling_price);

      if (
        !Number.isFinite(mrp) ||
        !Number.isFinite(sellingPrice) ||
        mrp < 0 ||
        sellingPrice < 0
      ) {
        setModalError("Please enter valid product prices.");
        return;
      }

      if (sellingPrice > mrp) {
        setModalError("Selling price cannot be greater than MRP.");
        return;
      }
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      brand: form.brand || null,
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      is_active: Boolean(form.is_active),
      is_featured: Boolean(form.is_featured),
    };

    if (hasPricing) {
      payload.pricing = {
        currency: "INR",
        mrp: Number(form.mrp).toFixed(2),
        selling_price: Number(form.selling_price).toFixed(2),
        tax_rate: form.tax_rate || null,
        is_tax_inclusive: Boolean(form.is_tax_inclusive),
        is_active: true,
      };
    }

    setSaving(true);

    try {
      if (editingProduct) {
        await apiRequest(`${PRODUCTS_API}${editingProduct.id}/`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        await apiRequest(PRODUCTS_API, {
          method: "POST",
          body: payload,
        });
      }

      closeModal();
      await fetchProducts();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleProductStatus = async (product) => {
    const nextStatus = !product.is_active;

    const confirmed = window.confirm(
      nextStatus
        ? `Activate "${product.name}"?`
        : `Deactivate "${product.name}"?`
    );

    if (!confirmed) return;

    setUpdatingId(product.id);
    setError("");

    try {
      await apiRequest(`${PRODUCTS_API}${product.id}/`, {
        method: "PATCH",
        body: { is_active: nextStatus },
      });

      await fetchProducts();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-red-600">
            SUPER ADMIN / CATALOG / PRODUCTS
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Products Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your product catalog, pricing and product visibility.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchProducts}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-red-700"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {/* API Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p className="font-semibold">Unable to load or update products.</p>
          <p className="mt-1 break-words">{error}</p>
          <button
            onClick={fetchProducts}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={products.length}
          icon={Package}
          color="bg-red-50 text-red-600"
        />

        <StatCard
          title="Active Products"
          value={activeCount}
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          title="Inactive Products"
          value={inactiveCount}
          icon={AlertTriangle}
          color="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Featured Products"
          value={featuredCount}
          icon={Star}
          color="bg-blue-50 text-blue-600"
        />
      </div>

      {/* Product Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Products
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredProducts.length} products found
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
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
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Product</th>
                <th className="px-5 py-4 font-semibold">SKU</th>
                <th className="px-5 py-4 font-semibold">Category</th>
                <th className="px-5 py-4 font-semibold">Brand</th>
                <th className="px-5 py-4 font-semibold">Price</th>
                <th className="px-5 py-4 font-semibold">Featured</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-14 text-center">
                    <RefreshCw
                      size={28}
                      className="mx-auto animate-spin text-red-500"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading products...
                    </p>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-12 w-12 rounded-xl border border-gray-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                              <Package size={20} />
                            </div>
                          )}

                          <span className="max-w-[220px] text-sm font-semibold text-gray-900">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500">
                        {product.sku}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {product.categoryLabel}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {product.brandLabel}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                        {product.displayPrice
                          ? formatPrice(product.displayPrice)
                          : "—"}
                      </td>

                      <td className="px-5 py-4">
                        {product.is_featured ? (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                            Featured
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400">—</span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            product.is_active
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {product.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            aria-label="View product"
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label="Edit product"
                            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleProductStatus(product)}
                            disabled={updatingId === product.id}
                            aria-label={
                              product.is_active
                                ? "Deactivate product"
                                : "Activate product"
                            }
                            title={
                              product.is_active
                                ? "Deactivate product"
                                : "Activate product"
                            }
                            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            {updatingId === product.id ? (
                              <RefreshCw
                                size={17}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredProducts.length === 0 && (
                    <tr>
                      <td colSpan="8" className="px-5 py-14 text-center">
                        <Package
                          size={30}
                          className="mx-auto mb-3 text-gray-300"
                        />
                        <p className="font-semibold text-gray-700">
                          No products found
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                          Try changing your filters or search.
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={closeModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter product information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Product Name">
                <input
                  required
                  maxLength={255}
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter product name"
                  className={inputClass}
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="SKU">
                  <input
                    required
                    maxLength={100}
                    value={form.sku}
                    onChange={(e) =>
                      setForm({ ...form, sku: e.target.value })
                    }
                    placeholder="Enter product SKU"
                    className={inputClass}
                  />
                </Field>

                <Field label="Brand">
                  <select
                    value={form.brand}
                    onChange={(e) =>
                      setForm({ ...form, brand: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="">No Brand</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Category">
                <select
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="">Select Category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {categories.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    No categories loaded. Check category API permissions.
                  </p>
                )}
              </Field>

              <Field label="Short Description">
                <input
                  value={form.short_description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      short_description: e.target.value,
                    })
                  }
                  placeholder="Brief product summary"
                  className={inputClass}
                />
              </Field>

              <Field label="Full Description">
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Enter product details and specifications"
                  className={inputClass}
                />
              </Field>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="mb-3 text-sm font-bold text-gray-900">
                  Product Pricing
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="MRP (₹)">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.mrp}
                      onChange={(e) =>
                        setForm({ ...form, mrp: e.target.value })
                      }
                      placeholder="1499"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Selling Price (₹)">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.selling_price}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          selling_price: e.target.value,
                        })
                      }
                      placeholder="1299"
                      className={inputClass}
                    />
                  </Field>
                </div>

                <div className="mt-4">
                  <Field label="Tax Rate">
                    <select
                      value={form.tax_rate}
                      onChange={(e) =>
                        setForm({ ...form, tax_rate: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">No Tax Rate Selected</option>
                      {taxRates.map((rate) => (
                        <option key={rate.id} value={rate.id}>
                          {rate.name} ({rate.rate_percentage}%)
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <label className="mt-4 flex items-center gap-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.is_tax_inclusive}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        is_tax_inclusive: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-red-600"
                  />
                  Selling price includes tax
                </label>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <h3 className="mb-3 text-sm font-bold text-gray-900">
                  Product Visibility
                </h3>

                <label className="flex items-center gap-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.checked })
                    }
                    className="h-4 w-4 accent-red-600"
                  />
                  Active product
                </label>

                <label className="mt-3 flex items-center gap-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({ ...form, is_featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-red-600"
                  />
                  Featured product
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {saving && (
                    <RefreshCw size={15} className="animate-spin" />
                  )}
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Preview Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Product Details
              </h2>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {selectedProduct.image ? (
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="mx-auto h-36 w-36 rounded-2xl border border-gray-100 object-cover"
              />
            ) : (
              <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <Package size={40} />
              </div>
            )}

            <h3 className="mt-4 text-center text-lg font-bold text-gray-900">
              {selectedProduct.name}
            </h3>

            <p className="mt-1 text-center text-sm text-gray-500">
              {selectedProduct.sku}
            </p>

            <div className="mt-5 space-y-3">
              {[
                ["Category", selectedProduct.categoryLabel],
                ["Brand", selectedProduct.brandLabel],
                ["Price", formatPrice(selectedProduct.displayPrice)],
                [
                  "Featured",
                  selectedProduct.is_featured ? "Yes" : "No",
                ],
                [
                  "Status",
                  selectedProduct.is_active ? "Active" : "Inactive",
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-gray-100 pb-3 text-sm"
                >
                  <span className="text-gray-500">{label}</span>
                  <span className="text-right font-semibold text-gray-900">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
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
