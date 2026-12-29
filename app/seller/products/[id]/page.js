
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  IndianRupee,
  Layers,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Power,
} from "lucide-react";

import { apiRequest } from "../../../../lib/api";

const emptyForm = {
  sku: "",
  mrp: "",
  sellingPrice: "",
};

const unwrap = (response) =>
  response?.data?.data ?? response?.data ?? response;

const getList = (response) => {
  const data = unwrap(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;

  return [];
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return String(status)
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

export default function EditProductPage() {
  const params = useParams();
  const offerId = params?.id;

  const [form, setForm] = useState(emptyForm);

  const [offer, setOffer] = useState(null);
  const [masterProduct, setMasterProduct] = useState(null);
  const [price, setPrice] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  };

  // -----------------------------------------
  // FETCH SELLER OFFER, MASTER PRODUCT & PRICE
  // -----------------------------------------

  const fetchData = useCallback(async () => {
    if (!offerId) return;

    setLoading(true);
    setError("");

    try {
      // First fetch the seller's offer.
      const offerResponse = await apiRequest(
        `vendor/offers/${offerId}/`,
        {
          method: "GET",
          authenticated: true,
        }
      );

      const offerData = unwrap(offerResponse);

      if (!offerData?.offer_id) {
        throw new Error("Seller offer details could not be loaded.");
      }

      setOffer(offerData);

      // Fetch master product and offer pricing.
      const [masterResponse, priceResponse] = await Promise.all([
        apiRequest(
          `vendor/offers/masters/${offerData.product_id}/`,
          {
            method: "GET",
            authenticated: true,
          }
        ),

        apiRequest(
          `vendor/offers/${offerId}/prices/?currency=INR&include_inactive=true`,
          {
            method: "GET",
            authenticated: true,
          }
        ),
      ]);

      const masterData = unwrap(masterResponse);
      const priceList = getList(priceResponse);

      setMasterProduct(masterData);

      // Prefer active price, otherwise use the latest available price.
      const selectedPrice =
        priceList.find((item) => item.is_active) ||
        priceList[0] ||
        null;

      setPrice(selectedPrice);

      setForm({
        sku: offerData.seller_sku || "",
        mrp: selectedPrice?.mrp != null
          ? String(selectedPrice.mrp)
          : "",
        sellingPrice: selectedPrice?.selling_price != null
          ? String(selectedPrice.selling_price)
          : "",
      });

    } catch (err) {
      console.error("Seller offer details error:", err);

      setError(
        err.message || "Unable to load seller offer details."
      );
    } finally {
      setLoading(false);
    }
  }, [offerId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // -----------------------------------------
  // UPDATE SELLER SKU AND OFFER PRICING
  // -----------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.sku.trim()) {
      setError("Please enter your Seller SKU.");
      return;
    }

    const mrp = Number(form.mrp);
    const sellingPrice = Number(form.sellingPrice);

    if (
      !Number.isFinite(mrp) ||
      mrp <= 0 ||
      !Number.isFinite(sellingPrice) ||
      sellingPrice <= 0
    ) {
      setError("Please enter valid product prices.");
      return;
    }

    if (sellingPrice > mrp) {
      setError("Selling price cannot be greater than MRP.");
      return;
    }

    if (!price?.id) {
      setError(
        "No existing offer price was found. Please contact your backend developer to verify the offer pricing setup."
      );
      return;
    }

    try {
      setSaving(true);

      // Update seller-specific SKU.
      if (form.sku.trim() !== (offer?.seller_sku || "")) {
        await apiRequest(`vendor/offers/${offerId}/`, {
          method: "PATCH",
          authenticated: true,
          body: {
            seller_sku: form.sku.trim(),
          },
        });
      }

      // Update offer price.
      if (
        String(price.mrp) !== mrp.toFixed(2) ||
        String(price.selling_price) !== sellingPrice.toFixed(2)
      ) {
        await apiRequest(
          `vendor/offers/${offerId}/prices/${price.id}/`,
          {
            method: "PATCH",
            authenticated: true,
            body: {
              mrp: mrp.toFixed(2),
              selling_price: sellingPrice.toFixed(2),
            },
          }
        );
      }

      await fetchData();

      setSuccess("Seller offer updated successfully.");

    } catch (err) {
      console.error("Seller offer update error:", err);

      setError(
        err.message || "Unable to update seller offer."
      );
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------------------
  // DEACTIVATE / REACTIVATE SELLER OFFER
  // -----------------------------------------

  const handleStatusChange = async () => {
    if (!offerId || !offer) return;

    const isDisabled = Boolean(offer.seller_disabled);

    const action = isDisabled ? "reactivate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this seller offer?`
    );

    if (!confirmed) return;

    setChangingStatus(true);
    setError("");
    setSuccess("");

    try {
      await apiRequest(
        `vendor/offers/${offerId}/${action}/`,
        {
          method: "POST",
          authenticated: true,
        }
      );

      await fetchData();

      setSuccess(
        `Seller offer ${action}d successfully.`
      );

    } catch (err) {
      console.error("Offer status error:", err);

      setError(
        err.message || `Unable to ${action} seller offer.`
      );
    } finally {
      setChangingStatus(false);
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
        <RefreshCw
          className="animate-spin text-red-500"
          size={30}
        />

        <p className="mt-4 text-sm font-semibold text-gray-500">
          Loading seller offer details...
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
          Seller / Products / Edit Offer
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              Edit Product
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your seller SKU and offer pricing.
            </p>
          </div>

          <span className="rounded-full bg-green-50 px-4 py-2 text-[10px] font-bold text-green-600">
            Offer ID: {offerId}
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

        {/* MASTER PRODUCT INFORMATION - READ ONLY */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Package size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Product Information
              </h2>

              <p className="text-xs text-gray-400">
                Master catalog information.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">

            <div>
              <label className={labelClass}>
                Product Name
              </label>

              <div className={inputClass}>
                {masterProduct?.name || "Product name unavailable"}
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Description
              </label>

              <div className={`${inputClass} min-h-24 whitespace-pre-wrap`}>
                {masterProduct?.description || "No description available."}
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Catalog Product ID
              </label>

              <div className={inputClass}>
                {offer?.product_id || "-"}
              </div>
            </div>

          </div>

          <p className="mt-4 text-xs text-gray-400">
            Product name and description are managed in the master
            catalog and cannot be changed from the seller panel.
          </p>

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
                Manage your seller offer prices.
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
                onChange={(e) =>
                  updateField("mrp", e.target.value)
                }
                className={inputClass}
                placeholder="Enter MRP"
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
                onChange={(e) =>
                  updateField("sellingPrice", e.target.value)
                }
                className={inputClass}
                placeholder="Enter selling price"
                required
              />
            </div>

          </div>

          {price && (
            <p className="mt-4 text-xs text-gray-400">
              Currency: {price.currency || "INR"} ·
              Price ID: {price.id}
            </p>
          )}

        </section>

        {/* SELLER IDENTIFICATION */}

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
                Your seller-specific product details.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label className={labelClass}>
              Seller SKU *
            </label>

            <input
              value={form.sku}
              onChange={(e) =>
                updateField("sku", e.target.value)
              }
              placeholder="Enter seller SKU"
              className={inputClass}
              required
            />
          </div>

          <p className="mt-3 text-xs text-gray-400">
            This SKU identifies your seller offer. The master
            catalog SKU is not editable here.
          </p>

        </section>

        {/* OFFER STATUS */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Offer Status
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Current status of your seller offer.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">

                <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-700">
                  {formatStatus(offer?.status)}
                </span>

                {offer?.seller_disabled && (
                  <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600">
                    Seller Disabled
                  </span>
                )}

                {offer?.admin_suspended && (
                  <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-600">
                    Admin Suspended
                  </span>
                )}

              </div>
            </div>

            <button
              type="button"
              onClick={handleStatusChange}
              disabled={
                changingStatus ||
                offer?.admin_suspended
              }
              className={`flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                offer?.seller_disabled
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "bg-red-600 text-white hover:bg-red-700"
              }`}
            >
              {changingStatus ? (
                <RefreshCw
                  size={15}
                  className="animate-spin"
                />
              ) : (
                <Power size={15} />
              )}

              {changingStatus
                ? "Updating..."
                : offer?.seller_disabled
                  ? "Reactivate Offer"
                  : "Deactivate Offer"}
            </button>

          </div>

          {offer?.admin_suspended && (
            <p className="mt-4 text-xs text-amber-600">
              This offer is suspended by the administrator.
              Contact the administrator for further assistance.
            </p>
          )}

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
              <RefreshCw
                size={16}
                className="animate-spin"
              />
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
