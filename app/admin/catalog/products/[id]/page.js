
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  Plus,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Star,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const PRODUCTS_API = "catalog/products/";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:bg-gray-50 disabled:text-gray-500";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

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

function getImageUrl(image) {
  if (typeof image === "string") return image;
  return image?.image || image?.url || image?.image_url || "";
}

function getPrice(product) {
  return product?.pricing || {};
}

function Field({ label, children }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

function StatusBadge({ active }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-green-50 text-green-700"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const productId = params?.id;

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);

  const [formData, setFormData] = useState(emptyForm);
  const [variantForm, setVariantForm] = useState({
    sku: "",
    attributes: '{\n  "size": "M"\n}',
    is_active: true,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [showVariantForm, setShowVariantForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingVariant, setSavingVariant] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [error, setError] = useState("");
  const [variantError, setVariantError] = useState("");

  const fetchProduct = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    setError("");

    try {
      const response = await apiRequest(
        `${PRODUCTS_API}${productId}/?currency=INR`
      );

      setProduct(response);

      const pricing = getPrice(response);

      setFormData({
        name: response.name || "",
        sku: response.sku || "",
        category:
          typeof response.category === "object"
            ? response.category?.id || ""
            : response.category || "",
        brand:
          typeof response.brand === "object"
            ? response.brand?.id || ""
            : response.brand || "",
        short_description: response.short_description || "",
        description: response.description || "",
        mrp: String(pricing.mrp ?? ""),
        selling_price: String(pricing.selling_price ?? ""),
        tax_rate: pricing.tax_rate || "",
        is_tax_inclusive: pricing.is_tax_inclusive ?? true,
        is_active: Boolean(response.is_active),
        is_featured: Boolean(response.is_featured),
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [productId]);

  const fetchVariants = useCallback(async () => {
    if (!productId) return;

    try {
      const response = await apiRequest(
        `${PRODUCTS_API}${productId}/variants/?page_size=100`
      );

      setVariants(getList(response));
    } catch (err) {
      setVariantError(getErrorMessage(err));
    }
  }, [productId]);

  useEffect(() => {
    fetchProduct();
    fetchVariants();
  }, [fetchProduct, fetchVariants]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const images = useMemo(() => {
    if (!product) return [];

    const productImages = Array.isArray(product.images)
      ? product.images
      : [];

    return productImages.map(getImageUrl).filter(Boolean);
  }, [product]);

  const primaryImage =
    getImageUrl(product?.primary_image) ||
    images[0] ||
    "";

  const stockLabel = "Managed separately";

  const handleCancel = () => {
    if (!product) return;

    const pricing = getPrice(product);

    setFormData({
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
      mrp: String(pricing.mrp ?? ""),
      selling_price: String(pricing.selling_price ?? ""),
      tax_rate: pricing.tax_rate || "",
      is_tax_inclusive: pricing.is_tax_inclusive ?? true,
      is_active: Boolean(product.is_active),
      is_featured: Boolean(product.is_featured),
    });

    setIsEditing(false);
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim() || !formData.sku.trim()) {
      setError("Product name and SKU are required.");
      return;
    }

    const hasPricing =
      formData.mrp !== "" || formData.selling_price !== "";

    if (hasPricing) {
      const mrp = Number(formData.mrp);
      const sellingPrice = Number(formData.selling_price);

      if (
        !Number.isFinite(mrp) ||
        !Number.isFinite(sellingPrice) ||
        mrp < 0 ||
        sellingPrice < 0
      ) {
        setError("Please enter valid pricing values.");
        return;
      }

      if (sellingPrice > mrp) {
        setError("Selling price cannot be greater than MRP.");
        return;
      }
    }

    const payload = {
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      short_description: formData.short_description.trim(),
      description: formData.description.trim(),
      category: formData.category,
      brand: formData.brand || null,
      is_active: Boolean(formData.is_active),
      is_featured: Boolean(formData.is_featured),
    };

    if (hasPricing) {
      payload.pricing = {
        currency: "INR",
        mrp: Number(formData.mrp).toFixed(2),
        selling_price: Number(formData.selling_price).toFixed(2),
        tax_rate: formData.tax_rate || null,
        is_tax_inclusive: Boolean(formData.is_tax_inclusive),
        is_active: true,
      };
    }

    setSaving(true);

    try {
      await apiRequest(`${PRODUCTS_API}${productId}/`, {
        method: "PATCH",
        body: payload,
      });

      await fetchProduct();
      setIsEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async () => {
    if (!product) return;

    const nextStatus = !product.is_active;

    const confirmed = window.confirm(
      nextStatus
        ? "Are you sure you want to activate this product?"
        : "Are you sure you want to deactivate this product?"
    );

    if (!confirmed) return;

    setUpdatingStatus(true);
    setError("");

    try {
      await apiRequest(`${PRODUCTS_API}${productId}/`, {
        method: "PATCH",
        body: { is_active: nextStatus },
      });

      await fetchProduct();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddVariant = async (e) => {
    e.preventDefault();
    setVariantError("");

    if (!variantForm.sku.trim()) {
      setVariantError("Variant SKU is required.");
      return;
    }

    let attributes;

    try {
      attributes = JSON.parse(variantForm.attributes);

      if (
        !attributes ||
        typeof attributes !== "object" ||
        Array.isArray(attributes)
      ) {
        throw new Error("Attributes must be a JSON object.");
      }
    } catch {
      setVariantError(
        "Enter valid JSON attributes, for example: {\"size\":\"M\",\"color\":\"Black\"}"
      );
      return;
    }

    setSavingVariant(true);

    try {
      await apiRequest(`${PRODUCTS_API}${productId}/variants/`, {
        method: "POST",
        body: {
          product: productId,
          sku: variantForm.sku.trim(),
          attributes,
          is_active: Boolean(variantForm.is_active),
          display_order: variants.length,
        },
      });

      setVariantForm({
        sku: "",
        attributes: '{\n  "size": "M"\n}',
        is_active: true,
      });

      setShowVariantForm(false);
      await fetchVariants();
    } catch (err) {
      setVariantError(getErrorMessage(err));
    } finally {
      setSavingVariant(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <RefreshCw size={30} className="animate-spin text-red-600" />
        <p className="mt-3 text-sm text-gray-500">
          Loading product details...
        </p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <AlertCircle className="mx-auto text-red-500" size={35} />
        <h2 className="mt-3 text-lg font-bold text-gray-900">
          Product not found
        </h2>
        <p className="mt-2 text-sm text-gray-500">{error}</p>
        <Link
          href="/admin/catalog/products"
          className="mt-5 inline-flex rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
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
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                form="product-details-form"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleStatusToggle}
                disabled={updatingStatus}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                {updatingStatus && (
                  <RefreshCw size={16} className="animate-spin" />
                )}
                {product.is_active ? "Deactivate" : "Activate"}
              </button>

              <button
                type="button"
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

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p className="break-words">{error}</p>
        </div>
      )}

      {/* Product Overview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Images */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-bold text-gray-900">Product Images</h2>
            <ImageIcon size={19} className="text-gray-400" />
          </div>

          <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-100">
            {primaryImage ? (
              <img
                src={primaryImage}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-gray-400">
                <Package size={55} strokeWidth={1.2} />
                <span className="text-sm">No product image</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-2">
              {images.slice(0, 4).map((image, index) => (
                <img
                  key={`${image}-${index}`}
                  src={image}
                  alt={`${product.name} ${index + 1}`}
                  className="aspect-square w-full rounded-lg border border-gray-100 object-cover"
                />
              ))}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between">
            <span className="text-sm text-gray-500">Product Status</span>
            <StatusBadge active={product.is_active} />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-gray-500">Purchasable</span>
            <span className="text-sm font-semibold text-gray-800">
              {product.is_purchasable ? "Yes" : "No"}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-gray-500">Featured</span>
            <span className="text-sm font-semibold text-gray-800">
              {product.is_featured ? "Yes" : "No"}
            </span>
          </div>
        </div>

        {/* Basic Information */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <Package size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Basic Information
              </h2>
              <p className="text-xs text-gray-500">
                Product name, description and classification
              </p>
            </div>
          </div>

          <form
            id="product-details-form"
            onSubmit={handleSave}
            className="space-y-5"
          >
            <Field label="Product Name">
              <input
                disabled={!isEditing}
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                className={inputClass}
              />
            </Field>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="SKU">
                <input
                  disabled={!isEditing}
                  value={formData.sku}
                  onChange={(e) => updateField("sku", e.target.value)}
                  className={inputClass}
                />
              </Field>

              <Field label="Brand">
                <input
                  disabled
                  value={product.brand_name || "—"}
                  className={inputClass}
                />
              </Field>

              <Field label="Category">
                <input
                  disabled
                  value={product.category_name || "—"}
                  className={inputClass}
                />
              </Field>

              <Field label="Slug">
                <input
                  disabled
                  value={product.slug || "—"}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Short Description">
              <input
                disabled={!isEditing}
                value={formData.short_description}
                onChange={(e) =>
                  updateField("short_description", e.target.value)
                }
                className={inputClass}
              />
            </Field>

            <Field label="Full Description">
              <textarea
                disabled={!isEditing}
                rows={4}
                value={formData.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
                className={inputClass}
              />
            </Field>

            <div className="space-y-3 border-t border-gray-100 pt-4">
              <label className="flex items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  disabled={!isEditing}
                  checked={formData.is_active}
                  onChange={(e) =>
                    updateField("is_active", e.target.checked)
                  }
                  className="h-4 w-4 accent-red-600"
                />
                Active product
              </label>

              <label className="flex items-center gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  disabled={!isEditing}
                  checked={formData.is_featured}
                  onChange={(e) =>
                    updateField("is_featured", e.target.checked)
                  }
                  className="h-4 w-4 accent-red-600"
                />
                Featured product
              </label>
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
              <p className="text-xs text-gray-500">
                Product-level pricing information
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="MRP (₹)">
              <input
                type="number"
                min="0"
                step="0.01"
                disabled={!isEditing}
                value={formData.mrp}
                onChange={(e) => updateField("mrp", e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Selling Price (₹)">
              <input
                type="number"
                min="0"
                step="0.01"
                disabled={!isEditing}
                value={formData.selling_price}
                onChange={(e) =>
                  updateField("selling_price", e.target.value)
                }
                className={inputClass}
              />
            </Field>

            <Field label="Tax Rate ID">
              <input
                disabled={!isEditing}
                value={formData.tax_rate}
                onChange={(e) => updateField("tax_rate", e.target.value)}
                placeholder="Tax rate UUID (optional)"
                className={inputClass}
              />
            </Field>
          </div>

          <label className="mt-5 flex items-center gap-3 text-sm text-gray-700">
            <input
              type="checkbox"
              disabled={!isEditing}
              checked={formData.is_tax_inclusive}
              onChange={(e) =>
                updateField("is_tax_inclusive", e.target.checked)
              }
              className="h-4 w-4 accent-red-600"
            />
            Selling price includes tax
          </label>

          <div className="mt-5 rounded-xl bg-gray-50 p-4">
            <p className="text-xs text-gray-500">Current Selling Price</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              ₹
              {Number(formData.selling_price || 0).toLocaleString("en-IN")}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Layers size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Inventory Details
              </h2>
              <p className="text-xs text-gray-500">
                Stock is managed through the inventory module
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-800">
              Inventory management is separate
            </p>
            <p className="mt-2 text-sm text-blue-700">
              Stock quantity, low-stock threshold and stock movements are
              maintained by the Inventory API, not by editing product details.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-xl bg-gray-50 p-4">
            <span className="text-sm text-gray-500">Stock information</span>
            <span className="text-sm font-semibold text-gray-800">
              {stockLabel}
            </span>
          </div>
        </section>
      </div>

      {/* Product Variants */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-gray-900">Product Variants</h2>
            <p className="mt-1 text-xs text-gray-500">
              Product-specific combinations such as size, color or storage
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
              {variants.length} Variants
            </span>

            <button
              type="button"
              onClick={() => {
                setVariantError("");
                setShowVariantForm(!showVariantForm);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <Plus size={16} />
              Add Variant
            </button>
          </div>
        </div>

        {variantError && !showVariantForm && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {variantError}
          </div>
        )}

        {showVariantForm && (
          <form
            onSubmit={handleAddVariant}
            className="mb-6 space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4"
          >
            {variantError && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {variantError}
              </div>
            )}

            <Field label="Variant SKU">
              <input
                required
                value={variantForm.sku}
                onChange={(e) =>
                  setVariantForm({
                    ...variantForm,
                    sku: e.target.value,
                  })
                }
                placeholder="Example: PRODUCT-BLACK-M"
                className={inputClass}
              />
            </Field>

            <Field label="Variant Attributes (JSON)">
              <textarea
                required
                rows={4}
                value={variantForm.attributes}
                onChange={(e) =>
                  setVariantForm({
                    ...variantForm,
                    attributes: e.target.value,
                  })
                }
                className={inputClass}
              />
              <p className="mt-1 text-xs text-gray-500">
                Example: {"{"}"size": "M", "color": "Black"{"}"}
              </p>
            </Field>

            <label className="flex items-center gap-3 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={variantForm.is_active}
                onChange={(e) =>
                  setVariantForm({
                    ...variantForm,
                    is_active: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-red-600"
              />
              Active variant
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowVariantForm(false)}
                disabled={savingVariant}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingVariant}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {savingVariant && (
                  <RefreshCw size={15} className="animate-spin" />
                )}
                {savingVariant ? "Saving..." : "Create Variant"}
              </button>
            </div>
          </form>
        )}

        {variants.length === 0 ? (
          <div className="rounded-xl bg-gray-50 py-10 text-center">
            <Layers size={30} className="mx-auto text-gray-300" />
            <p className="mt-3 font-semibold text-gray-700">
              No variants found
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Add a variant to create product combinations.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Attributes</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Purchasable</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {variants.map((variant) => (
                  <tr key={variant.id}>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-800">
                      {variant.sku}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-600">
                      {variant.attributes
                        ? Object.entries(variant.attributes)
                            .map(([key, value]) => `${key}: ${value}`)
                            .join(", ")
                        : "—"}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-700">
                      {variant.pricing?.selling_price != null
                        ? `₹${Number(
                            variant.pricing.selling_price
                          ).toLocaleString("en-IN")}`
                        : "—"}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge active={variant.is_active} />
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-600">
                      {variant.is_purchasable ? "Yes" : "No"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Product Metadata */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-bold text-gray-900">
          Additional Information
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gray-500">Product ID</p>
            <p className="mt-1 break-all text-sm font-semibold text-gray-800">
              {product.id}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Created At</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {product.created_at
                ? new Date(product.created_at).toLocaleString("en-IN")
                : "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Last Updated</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {product.updated_at
                ? new Date(product.updated_at).toLocaleString("en-IN")
                : "—"}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">Featured Product</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-gray-800">
              <Star
                size={15}
                className={
                  product.is_featured
                    ? "fill-amber-400 text-amber-400"
                    : "text-gray-300"
                }
              />
              {product.is_featured ? "Yes" : "No"}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
