
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Layers,
  IndianRupee,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Search,
} from "lucide-react";

import { apiRequest } from "../../../../lib/api";

const unwrap = (response) =>
  response?.data?.data ?? response?.data ?? response;

const getList = (response) => {
  const data = unwrap(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;

  return [];
};

export default function AddProductPage() {
  const [products, setProducts] = useState([]);
  const [variants, setVariants] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("");

  const [search, setSearch] = useState("");

  const [form, setForm] = useState({
    sku: "",
    mrp: "",
    sellingPrice: "",
  });

  const [loading, setLoading] = useState(true);
  const [loadingVariants, setLoadingVariants] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [createdOfferId, setCreatedOfferId] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-50";

  const labelClass = "text-xs font-bold text-gray-700";

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // -----------------------------------------
  // FETCH MASTER CATALOG PRODUCTS
  // -----------------------------------------

  const fetchProducts = async (searchValue = "") => {
    setLoading(true);
    setMessage("");

    try {
      const endpoint = searchValue.trim()
        ? `vendor/offers/masters/?search=${encodeURIComponent(
            searchValue.trim()
          )}`
        : "vendor/offers/masters/";

      const response = await apiRequest(endpoint, {
        method: "GET",
        authenticated: true,
      });

      setProducts(getList(response));
    } catch (error) {
      console.error("Master products error:", error);

      setMessageType("error");
      setMessage(
        error.message || "Unable to load catalog products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // -----------------------------------------
  // SELECT PRODUCT AND FETCH VARIANTS
  // -----------------------------------------

  const handleProductChange = async (productId) => {
    setSelectedProduct(productId);
    setSelectedVariant("");
    setVariants([]);
    setMessage("");

    if (!productId) return;

    setLoadingVariants(true);

    try {
      const response = await apiRequest(
        `vendor/offers/masters/${productId}/variants/`,
        {
          method: "GET",
          authenticated: true,
        }
      );

      setVariants(getList(response));
    } catch (error) {
      console.error("Product variants error:", error);

      setMessageType("error");
      setMessage(
        error.message || "Unable to load product variants."
      );
    } finally {
      setLoadingVariants(false);
    }
  };

  // -----------------------------------------
  // VALIDATION
  // -----------------------------------------

  const validateForm = () => {
    if (!selectedProduct) {
      return "Please select a catalog product.";
    }

    if (!selectedVariant) {
      return "Please select a product variant.";
    }

    if (!form.sku.trim()) {
      return "Please enter your Seller SKU.";
    }

    const mrp = Number(form.mrp);
    const sellingPrice = Number(form.sellingPrice);

    if (!Number.isFinite(mrp) || mrp <= 0) {
      return "Please enter a valid MRP.";
    }

    if (
      !Number.isFinite(sellingPrice) ||
      sellingPrice <= 0
    ) {
      return "Please enter a valid selling price.";
    }

    if (sellingPrice > mrp) {
      return "Selling price cannot be greater than MRP.";
    }

    return null;
  };

  // -----------------------------------------
  // CREATE SELLER OFFER + PRICE
  // -----------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting || createdOfferId) return;

    setMessage("");

    const validationError = validateForm();

    if (validationError) {
      setMessageType("error");
      setMessage(validationError);
      return;
    }

    try {
      setSubmitting(true);

      // STEP 1: CREATE SELLER OFFER

      const offerResponse = await apiRequest(
        "vendor/offers/",
        {
          method: "POST",
          authenticated: true,
          body: {
            product_id: selectedProduct,
            variant_id: selectedVariant,
            seller_sku: form.sku.trim(),
          },
        }
      );

      const offer = unwrap(offerResponse);
      const offerId = offer?.offer_id;

      if (!offerId) {
        throw new Error(
          "Offer creation response did not contain an offer ID. Check the seller offer listing before retrying."
        );
      }

      // Save ID immediately so a pricing error does not
      // accidentally create a duplicate offer on retry.
      setCreatedOfferId(offerId);

      // STEP 2: CREATE OFFER PRICE

      try {
        await apiRequest(
          `vendor/offers/${offerId}/prices/`,
          {
            method: "POST",
            authenticated: true,
            body: {
              currency: "INR",
              mrp: Number(form.mrp).toFixed(2),
              selling_price: Number(
                form.sellingPrice
              ).toFixed(2),
              is_tax_inclusive: true,
              effective_from: new Date().toISOString(),
              is_active: true,
            },
          }
        );

        setMessageType("success");
        setMessage(
          `Seller offer created successfully! Offer ID: ${offerId}`
        );

        window.location.assign("/seller/products");
      } catch (priceError) {
        console.error("Offer price creation error:", priceError);

        setMessageType("error");
        setMessage(
          `Offer created (ID: ${offerId}), but pricing could not be saved: ${
            priceError.message || "Unknown pricing error"
          }. Do not submit the form again; the offer already exists.`
        );
      }
    } catch (error) {
      console.error("Seller offer creation error:", error);

      setMessageType("error");
      setMessage(
        error.message || "Unable to create seller offer."
      );
    } finally {
      setSubmitting(false);
    }
  };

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
          Seller / Products / Add
        </p>

        <h1 className="mt-2 text-2xl font-extrabold text-gray-900">
          Add New Product
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Select a catalog product and create your seller offer.
        </p>
      </div>

      {/* FEEDBACK */}

      {message && (
        <div
          role="alert"
          className={`flex items-start gap-2 rounded-xl border p-4 text-xs ${
            messageType === "success"
              ? "border-green-100 bg-green-50 text-green-700"
              : "border-red-100 bg-red-50 text-red-700"
          }`}
        >
          {messageType === "success" ? (
            <CheckCircle2 size={17} className="shrink-0" />
          ) : (
            <AlertCircle size={17} className="shrink-0" />
          )}

          <p>{message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* MASTER PRODUCT SELECTION */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Package size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Select Product
              </h2>

              <p className="text-xs text-gray-400">
                Choose an existing product from the master catalog.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">

            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search catalog products..."
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-red-400"
              />
            </div>

            <button
              type="button"
              onClick={() => fetchProducts(search)}
              disabled={loading}
              className="rounded-xl bg-gray-900 px-5 py-3 text-xs font-bold text-white hover:bg-gray-700 disabled:opacity-50"
            >
              Search
            </button>

          </div>

          <div className="mt-5">
            <label className={labelClass}>
              Catalog Product *
            </label>

            <select
              value={selectedProduct}
              onChange={(event) =>
                handleProductChange(event.target.value)
              }
              className={inputClass}
              required
              disabled={loading}
            >
              <option value="">
                {loading
                  ? "Loading products..."
                  : "Select a product"}
              </option>

              {products.map((product) => (
                <option
                  key={product.id}
                  value={product.id}
                >
                  {product.name} — {product.sku || product.id}
                </option>
              ))}
            </select>

            {!loading && products.length === 0 && (
              <p className="mt-2 text-xs text-amber-600">
                No catalog products found.
              </p>
            )}
          </div>

          {selectedProduct && (
            <div className="mt-5 rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-bold text-gray-700">
                Selected Product
              </p>

              <p className="mt-2 text-sm font-semibold text-gray-900">
                {products.find(
                  (item) =>
                    String(item.id) === String(selectedProduct)
                )?.name}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Product ID: {selectedProduct}
              </p>
            </div>
          )}

        </section>

        {/* VARIANT */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Layers size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Product Variant
              </h2>

              <p className="text-xs text-gray-400">
                Select the size, color or available catalog variant.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label className={labelClass}>
              Select Variant *
            </label>

            <select
              value={selectedVariant}
              onChange={(event) =>
                setSelectedVariant(event.target.value)
              }
              className={inputClass}
              required
              disabled={!selectedProduct || loadingVariants}
            >
              <option value="">
                {!selectedProduct
                  ? "Select a product first"
                  : loadingVariants
                    ? "Loading variants..."
                    : "Select variant"}
              </option>

              {variants.map((variant) => (
                <option
                  key={variant.id}
                  value={variant.id}
                >
                  {variant.name ||
                    variant.label ||
                    variant.sku ||
                    `Variant ${variant.id}`}
                </option>
              ))}
            </select>

            {selectedProduct &&
              !loadingVariants &&
              variants.length === 0 && (
                <p className="mt-2 text-xs text-amber-600">
                  No variants were returned for this product.
                </p>
              )}
          </div>

        </section>

        {/* SELLER SKU */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Package size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Seller Identification
              </h2>

              <p className="text-xs text-gray-400">
                Add your own seller SKU.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label className={labelClass}>
              Seller SKU *
            </label>

            <input
              value={form.sku}
              onChange={(event) =>
                updateField("sku", event.target.value)
              }
              placeholder="e.g. STY-TS-001"
              className={inputClass}
              required
            />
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
                Offer Pricing
              </h2>

              <p className="text-xs text-gray-400">
                Set MRP and your selling price.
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
                value={form.mrp}
                onChange={(event) =>
                  updateField("mrp", event.target.value)
                }
                placeholder="1499"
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
                value={form.sellingPrice}
                onChange={(event) =>
                  updateField("sellingPrice", event.target.value)
                }
                placeholder="1299"
                className={inputClass}
                required
              />
            </div>

          </div>

          <p className="mt-4 text-xs text-gray-400">
            The offer will initially be created as a draft.
          </p>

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
            disabled={
              submitting ||
              loading ||
              loadingVariants ||
              Boolean(createdOfferId)
            }
            className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}

            {submitting
              ? "Creating Offer..."
              : "Create Seller Offer"}
          </button>

        </div>

      </form>
    </div>
  );
}
