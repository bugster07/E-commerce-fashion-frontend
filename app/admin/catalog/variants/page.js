
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const PRODUCTS_API = "catalog/products/";
const VARIANTS_API = "catalog/variants/";

const emptyForm = {
  product: "",
  sku: "",
  attributes: '{\n  "color": "Black",\n  "size": "M"\n}',
  mrp: "",
  selling_price: "",
  is_active: true,
  display_order: "0",
};

const getList = (response) => {
  if (Array.isArray(response)) return response;
  return response?.results || response?.data?.results || response?.data || [];
};

const getErrorMessage = (error) => {
  const data = error?.data || error?.response?.data;

  if (typeof data === "string") return data;

  if (data?.detail) return data.detail;
  if (data?.message) return data.message;

  if (data?.errors) {
    return Object.entries(data.errors)
      .map(([key, value]) => {
        const message = Array.isArray(value) ? value.join(", ") : value;
        return `${key}: ${message}`;
      })
      .join(" | ");
  }

  return error?.message || "Something went wrong. Please try again.";
};

const getAttributes = (variant) => {
  if (
    variant?.attributes &&
    typeof variant.attributes === "object" &&
    !Array.isArray(variant.attributes)
  ) {
    return variant.attributes;
  }

  return {};
};

const getPrice = (variant) => {
  const pricing = variant?.pricing;

  if (!pricing) return null;

  return (
    pricing.selling_price ??
    pricing.final_payable ??
    pricing.final_price ??
    pricing.price ??
    null
  );
};

const formatPrice = (value) => {
  if (value === null || value === undefined || value === "") return "—";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value));
};

export default function VariantsPage() {
  const [products, setProducts] = useState([]);
  const [variants, setVariants] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [productFilter, setProductFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const fetchVariants = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const productResponse = await apiRequest(
        `${PRODUCTS_API}?page_size=100&ordering=name`
      );

      const productList = getList(productResponse);

      setProducts(productList);

      const variantResponses = await Promise.all(
        productList.map(async (product) => {
          try {
            const response = await apiRequest(
              `${PRODUCTS_API}${product.id}/variants/?page_size=100`
            );

            return getList(response).map((variant) => ({
              ...variant,
              product: product.id,
              product_name: variant.product_name || product.name,
            }));
          } catch (err) {
            return {
              __productError: true,
              productName: product.name,
              message: getErrorMessage(err),
            };
          }
        })
      );

      const failedProducts = variantResponses.filter(
        (item) => !Array.isArray(item)
      );

      const allVariants = variantResponses
        .filter(Array.isArray)
        .flat();

      setVariants(allVariants);

      if (failedProducts.length) {
        setError(
          `Variants could not be loaded for ${failedProducts.length} product(s). Check your catalog permissions.`
        );
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setProducts([]);
      setVariants([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVariants();
  }, [fetchVariants]);

  const filteredVariants = useMemo(() => {
    return variants.filter((variant) => {
      const attributes = getAttributes(variant);

      const attributeText = Object.entries(attributes)
        .map(([key, value]) => `${key} ${value}`)
        .join(" ");

      const query = search.toLowerCase();

      const matchesSearch =
        (variant.product_name || "").toLowerCase().includes(query) ||
        (variant.sku || "").toLowerCase().includes(query) ||
        attributeText.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && variant.is_active) ||
        (statusFilter === "Inactive" && !variant.is_active);

      const matchesProduct =
        productFilter === "All" || variant.product === productFilter;

      return matchesSearch && matchesStatus && matchesProduct;
    });
  }, [variants, search, statusFilter, productFilter]);

  const activeCount = variants.filter((variant) => variant.is_active).length;

  const inactiveCount = variants.length - activeCount;

  const openAddModal = () => {
    setEditingVariant(null);
    setForm(emptyForm);
    setModalError("");
    setModalOpen(true);
  };

  const openEditModal = (variant) => {
    setEditingVariant(variant);

    setForm({
      product: variant.product || "",
      sku: variant.sku || "",
      attributes: JSON.stringify(getAttributes(variant), null, 2),
      mrp: String(variant.pricing?.mrp ?? ""),
      selling_price: String(variant.pricing?.selling_price ?? ""),
      is_active: Boolean(variant.is_active),
      display_order: String(variant.display_order ?? 0),
    });

    setModalError("");
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setModalError("");

    if (!form.product) {
      setModalError("Please select a product.");
      return;
    }

    let parsedAttributes;

    try {
      parsedAttributes = JSON.parse(form.attributes);

      if (
        !parsedAttributes ||
        typeof parsedAttributes !== "object" ||
        Array.isArray(parsedAttributes)
      ) {
        throw new Error("Attributes must be a JSON object.");
      }
    } catch (err) {
      setModalError(
        err.message || "Enter valid JSON for variant attributes."
      );
      return;
    }

    if (!Object.keys(parsedAttributes).length) {
      setModalError("Add at least one variant attribute.");
      return;
    }

    if (
      (form.mrp && Number(form.mrp) < 0) ||
      (form.selling_price && Number(form.selling_price) < 0)
    ) {
      setModalError("Prices cannot be negative.");
      return;
    }

    if (
      form.mrp &&
      form.selling_price &&
      Number(form.selling_price) > Number(form.mrp)
    ) {
      setModalError("Selling price cannot exceed MRP.");
      return;
    }

    const payload = {
      product: form.product,
      sku: form.sku.trim(),
      attributes: parsedAttributes,
      is_active: form.is_active,
      display_order: Number(form.display_order) || 0,
    };

    if (form.mrp || form.selling_price) {
      if (!form.mrp || !form.selling_price) {
        setModalError("Enter both MRP and selling price.");
        return;
      }

      payload.pricing = {
        currency: "INR",
        mrp: Number(form.mrp),
        selling_price: Number(form.selling_price),
        is_active: true,
      };
    }

    setSaving(true);

    try {
      if (editingVariant) {
        await apiRequest(`${VARIANTS_API}${editingVariant.id}/`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        await apiRequest(
          `${PRODUCTS_API}${form.product}/variants/`,
          {
            method: "POST",
            body: payload,
          }
        );
      }

      setModalOpen(false);
      setEditingVariant(null);
      setForm(emptyForm);

      await fetchVariants();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (variant) => {
    const confirmed = window.confirm(
      `Delete variant "${variant.sku}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(variant.id);
    setError("");

    try {
      await apiRequest(`${VARIANTS_API}${variant.id}/`, {
        method: "DELETE",
      });

      setVariants((prev) =>
        prev.filter((item) => item.id !== variant.id)
      );

      if (selectedVariant?.id === variant.id) {
        setSelectedVariant(null);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const getProductName = (variant) =>
    variant.product_name ||
    products.find((product) => product.id === variant.product)?.name ||
    "Unknown Product";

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
            Manage product combinations, attributes, pricing and availability.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchVariants}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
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
            disabled={!products.length || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            Add Variant
          </button>
        </div>
      </div>

      {/* API Notice */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
        <strong>Live catalog data:</strong> Variants are loaded from their
        associated products. Stock quantities are managed separately through
        Inventory.
      </div>

      {error && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={fetchVariants}
            className="text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
            title: "Inactive Variants",
            value: inactiveCount,
            icon: AlertTriangle,
            color: "bg-amber-50 text-amber-600",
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
                {loading ? "—" : item.value}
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
              {loading ? "Loading variants..." : `${filteredVariants.length} variants found`}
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
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-red-400"
            >
              <option value="All">All Products</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>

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
                <th className="px-5 py-4 font-semibold">Variant SKU</th>
                <th className="px-5 py-4 font-semibold">Attributes</th>
                <th className="px-5 py-4 font-semibold">Price</th>
                <th className="px-5 py-4 font-semibold">Purchasable</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center text-sm text-gray-400">
                    Loading product variants...
                  </td>
                </tr>
              ) : (
                filteredVariants.map((variant) => {
                  const attributes = getAttributes(variant);
                  const price = getPrice(variant);

                  return (
                    <tr key={variant.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                        {getProductName(variant)}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500">
                        {variant.sku}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex max-w-[260px] flex-wrap gap-1.5">
                          {Object.entries(attributes).map(([key, value]) => (
                            <span
                              key={key}
                              className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs text-gray-600"
                            >
                              <span className="font-semibold">{key}:</span>{" "}
                              {String(value)}
                            </span>
                          ))}

                          {!Object.keys(attributes).length && (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                        {formatPrice(price)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            variant.is_purchasable
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {variant.is_purchasable ? "Yes" : "No"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            variant.is_active
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {variant.is_active ? "Active" : "Inactive"}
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
                            onClick={() => handleDelete(variant)}
                            disabled={deletingId === variant.id}
                            aria-label="Delete variant"
                            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                          >
                            {deletingId === variant.id ? (
                              <RefreshCw size={17} className="animate-spin" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}

              {!loading && filteredVariants.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-14 text-center">
                    <Layers3
                      size={30}
                      className="mx-auto mb-3 text-gray-300"
                    />

                    <p className="font-semibold text-gray-700">
                      No variants found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Try another search or add a variant to a product.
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
          onClick={() => !saving && setModalOpen(false)}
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
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Select Product
                </label>

                <select
                  required
                  value={form.product}
                  disabled={Boolean(editingVariant)}
                  onChange={(e) =>
                    setForm({ ...form, product: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400 disabled:bg-gray-100"
                >
                  <option value="">Choose a product</option>

                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>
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
                  placeholder="e.g. STY-TEE-BLK-M"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Variant Attributes (JSON)
                </label>

                <textarea
                  required
                  rows={6}
                  value={form.attributes}
                  onChange={(e) =>
                    setForm({ ...form, attributes: e.target.value })
                  }
                  placeholder={'{\n  "color": "Black",\n  "size": "M"\n}'}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono text-sm outline-none focus:border-red-400"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Example: {"{ \"color\": \"Black\", \"size\": \"M\" }"}.
                  Use attributes appropriate to the selected category.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    MRP (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.mrp}
                    onChange={(e) =>
                      setForm({ ...form, mrp: e.target.value })
                    }
                    placeholder="Optional"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Selling Price (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.selling_price}
                    onChange={(e) =>
                      setForm({ ...form, selling_price: e.target.value })
                    }
                    placeholder="Optional"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Display Order
                </label>

                <input
                  type="number"
                  min="0"
                  value={form.display_order}
                  onChange={(e) =>
                    setForm({ ...form, display_order: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-red-400"
                />
              </div>

              <label className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({ ...form, is_active: e.target.checked })
                  }
                  className="h-4 w-4 accent-red-600"
                />

                <span className="text-sm font-medium text-gray-700">
                  Active variant
                </span>
              </label>

              {modalError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {modalError}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingVariant
                      ? "Save Changes"
                      : "Create Variant"}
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
              {getProductName(selectedVariant)}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {selectedVariant.sku}
            </p>

            <div className="mt-5 space-y-3">
              {[
                ["Product", getProductName(selectedVariant)],
                ["SKU", selectedVariant.sku],
                ["Price", formatPrice(getPrice(selectedVariant))],
                ["Purchasable", selectedVariant.is_purchasable ? "Yes" : "No"],
                ["Status", selectedVariant.is_active ? "Active" : "Inactive"],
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

            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-gray-700">
                Attributes
              </p>

              <pre className="overflow-x-auto rounded-xl bg-gray-50 p-4 text-xs text-gray-700">
                {JSON.stringify(getAttributes(selectedVariant), null, 2)}
              </pre>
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
