
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Package,
  IndianRupee,
  Layers,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "../../../../lib/api";

const emptyForm = {
  name: "",
  description: "",
  category: "",
  brand: "",
  sku: "",
  price: "",
  salePrice: "",
  status: "Draft",
};

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.data?.results)) return response.data.results;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getPrice = (product) => {
  const pricing = product?.pricing || {};

  return (
    pricing.selling_price ??
    pricing.final_price ??
    pricing.price ??
    product?.selling_price ??
    product?.price ??
    ""
  );
};

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id;

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
    setSuccess("");
  };

  // -----------------------------------------
  // LOAD PRODUCT, CATEGORIES AND BRANDS
  // -----------------------------------------

  const fetchData = useCallback(async () => {
    if (!productId) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const [productResponse, categoryResponse, brandResponse] =
        await Promise.all([
          apiRequest(`catalog/products/${productId}/`, {
            method: "GET",
            authenticated: true,
          }),
          apiRequest("catalog/categories/?page_size=100", {
            method: "GET",
            authenticated: true,
          }),
          apiRequest("catalog/brands/?page_size=100", {
            method: "GET",
            authenticated: true,
          }),
        ]);

      const product = productResponse?.data || productResponse;

      if (!product?.id) {
        throw new Error("Product details could not be loaded.");
      }

      const categoryList = getList(categoryResponse);
      const brandList = getList(brandResponse);

      setCategories(categoryList);
      setBrands(brandList);

      const categoryId =
        typeof product.category === "object"
          ? product.category?.id
          : product.category || "";

      const brandId =
        typeof product.brand === "object"
          ? product.brand?.id
          : product.brand || "";

      const pricing = product.pricing || {};

      setForm({
        name: product.name || "",
        description:
          product.description ||
          product.short_description ||
          "",
        category: categoryId,
        brand: brandId || "",
        sku: product.sku || "",
        price: String(
          pricing.mrp ?? pricing.selling_price ?? getPrice(product)
        ),
        salePrice: String(
          pricing.selling_price ?? getPrice(product)
        ),
        status: product.is_active === false ? "Draft" : "Active",
      });
    } catch (err) {
      console.error("Product details error:", err);
      setError(err.message || "Unable to load product details.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // -----------------------------------------
  // UPDATE PRODUCT
  // -----------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.category || !form.price) {
      setError("Please complete all required product fields.");
      return;
    }

    const regularPrice = Number(form.price);
    const salePrice = Number(form.salePrice || form.price);

    if (
      !Number.isFinite(regularPrice) ||
      regularPrice <= 0 ||
      !Number.isFinite(salePrice) ||
      salePrice <= 0
    ) {
      setError("Please enter valid product prices.");
      return;
    }

    if (salePrice > regularPrice) {
      setError("Selling price cannot be greater than MRP.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        brand: form.brand || null,
        sku: form.sku.trim(),
        is_active: form.status === "Active",
        pricing: {
          currency: "INR",
          mrp: regularPrice.toFixed(2),
          selling_price: salePrice.toFixed(2),
          is_active: true,
        },
      };

      await apiRequest(`catalog/products/${productId}/`, {
        method: "PATCH",
        authenticated: true,
        body: payload,
      });

      setSuccess("Product updated successfully.");

      // Refresh product information from the server.
      await fetchData();
      setSuccess("Product updated successfully.");
    } catch (err) {
      console.error("Product update error:", err);
      setError(err.message || "Unable to update product.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-50";

  const labelClass = "text-xs font-bold text-gray-700";

  // -----------------------------------------
  // LOADING STATE
  // -----------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <RefreshCw className="animate-spin text-red-500" size={30} />
        <p className="mt-4 text-sm font-semibold text-gray-500">
          Loading product details...
        </p>
      </div>
    );
  }

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <div className="mx-auto max-w-6xl space-y-7">

      {/* HEADER */}

      <div>
        <Link
          href="/seller/products"
          className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={15} />
          Back to Products
        </Link>

        <p className="text-xs text-gray-400">
          Seller / Products / Edit
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              Edit Product
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Update your product information and pricing.
            </p>
          </div>

          <span className="rounded-full bg-green-50 px-4 py-2 text-[10px] font-bold text-green-600">
            Product ID: {productId}
          </span>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-xs text-red-700"
        >
          <AlertCircle size={17} className="shrink-0" />
          {error}
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-green-100 bg-green-50 p-4 text-xs text-green-700"
        >
          <CheckCircle2 size={17} className="shrink-0" />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* BASIC INFORMATION */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Package size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Basic Information
              </h2>
              <p className="text-xs text-gray-400">
                Edit your product details.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label className={labelClass}>Product Name *</label>
              <input
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Product name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                rows={5}
                value={form.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
                placeholder="Product description..."
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Category *</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    updateField("category", e.target.value)
                  }
                  className={inputClass}
                  required
                >
                  <option value="">Select Category</option>

                  {categories.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>

                {categories.length === 0 && (
                  <p className="mt-2 text-xs text-amber-600">
                    No categories are available.
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Brand</label>
                <select
                  value={form.brand}
                  onChange={(e) =>
                    updateField("brand", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="">No Brand</option>

                  {brands.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* PRICING */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <IndianRupee size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Pricing
              </h2>
              <p className="text-xs text-gray-400">
                Update product prices.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>
                Regular Price / MRP (₹) *
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Selling Price (₹) *
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.salePrice}
                onChange={(e) =>
                  updateField("salePrice", e.target.value)
                }
                className={inputClass}
                required
              />
            </div>
          </div>
        </section>

        {/* PRODUCT IDENTIFICATION */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Layers size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Product Identification
              </h2>
              <p className="text-xs text-gray-400">
                Update product SKU.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label className={labelClass}>SKU</label>
            <input
              value={form.sku}
              onChange={(e) => updateField("sku", e.target.value)}
              placeholder="Product SKU"
              className={inputClass}
            />
          </div>

          <p className="mt-3 text-xs text-gray-400">
            Stock quantity and variants are managed through their
            respective inventory and variant APIs.
          </p>
        </section>

        {/* STATUS */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <h2 className="text-base font-bold text-gray-900">
            Product Status
          </h2>

          <select
            value={form.status}
            onChange={(e) => updateField("status", e.target.value)}
            className={inputClass}
          >
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
          </select>
        </section>

        {/* ACTIONS */}

        <div className="flex flex-wrap justify-end gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <Link
            href="/seller/products"
            className="rounded-xl border border-gray-200 px-5 py-3 text-xs font-bold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving || loading}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}

            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
