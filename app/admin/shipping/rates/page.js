
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  X,
  IndianRupee,
  MapPin,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Trash2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const RATE_API = "/shipping/rates/";
const METHOD_API = "/shipping/methods/";
const ZONE_API = "/shipping/zones/";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

const emptyForm = {
  shipping_method: "",
  zone: "",
  currency: "INR",
  rate_type: "FLAT",
  base_charge: "50.00",
  cod_fee: "0.00",
  free_shipping_threshold: "",
  min_order_value: "0.00",
  max_order_value: "",
  is_cod_eligible: false,
  estimated_min_days: "",
  estimated_max_days: "",
};

function getErrorMessage(error) {
  const data = error?.data;

  if (data?.detail) return data.detail;
  if (data?.message) return data.message;

  if (data && typeof data === "object") {
    const firstError = Object.values(data).flat().find(Boolean);

    if (firstError) {
      return typeof firstError === "string"
        ? firstError
        : "Please check the submitted information.";
    }
  }

  return error?.message || "Something went wrong.";
}

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-green-50 text-green-700"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      {active ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
      {active ? "Active" : "Inactive"}
    </span>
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

function Stat({ title, value, color = "text-gray-900" }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`mt-2 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

export default function ShippingRatesPage() {
  const [rates, setRates] = useState([]);
  const [methods, setMethods] = useState([]);
  const [zones, setZones] = useState([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page_size: "100",
        ordering: "-created_at",
      });

      if (search.trim()) params.set("search", search.trim());

      if (filter === "Active") params.set("is_active", "true");
      if (filter === "Inactive") params.set("is_active", "false");

      const [rateResponse, methodResponse, zoneResponse] =
        await Promise.all([
          apiRequest(`${RATE_API}?${params.toString()}`),
          apiRequest(`${METHOD_API}?page_size=100`),
          apiRequest(`${ZONE_API}?page_size=100`),
        ]);

      setRates(normalizeList(rateResponse));
      setMethods(normalizeList(methodResponse));
      setZones(normalizeList(zoneResponse));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, filter]);

  useEffect(() => {
    const timer = setTimeout(loadData, 300);
    return () => clearTimeout(timer);
  }, [loadData]);

  const activeCount = useMemo(
    () => rates.filter((rate) => rate.is_active).length,
    [rates]
  );

  const startingRate = useMemo(() => {
    if (!rates.length) return "—";

    const amounts = rates
      .map((rate) => Number(rate.base_charge))
      .filter(Number.isFinite);

    return amounts.length
      ? `₹${Math.min(...amounts).toFixed(2)}`
      : "—";
  }, [rates]);

  const getMethodName = (id) => {
    return (
      methods.find((method) => method.id === id)?.name ||
      "Unknown method"
    );
  };

  const getZoneName = (id) => {
    return zones.find((zone) => zone.id === id)?.name || "Unknown zone";
  };

  const openModal = (item = null) => {
    setEditing(item);
    setFormError("");
    setError("");
    setSuccess("");

    if (item) {
      setForm({
        shipping_method: item.shipping_method || "",
        zone: item.zone || "",
        currency: item.currency || "INR",
        rate_type: item.rate_type || "FLAT",
        base_charge: item.base_charge ?? "0.00",
        cod_fee: item.cod_fee ?? "0.00",
        free_shipping_threshold:
          item.free_shipping_threshold ?? "",
        min_order_value: item.min_order_value ?? "0.00",
        max_order_value: item.max_order_value ?? "",
        is_cod_eligible: Boolean(item.is_cod_eligible),
        estimated_min_days: item.estimated_min_days ?? "",
        estimated_max_days: item.estimated_max_days ?? "",
      });
    } else {
      setForm({
        ...emptyForm,
        shipping_method: methods[0]?.id || "",
        zone: zones[0]?.id || "",
      });
    }

    setModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModal(false);
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
  };

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveRate = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.shipping_method || !form.zone) {
      setFormError("Please select a shipping method and shipping zone.");
      return;
    }

    if (Number(form.base_charge) < 0 || Number(form.cod_fee) < 0) {
      setFormError("Shipping charges cannot be negative.");
      return;
    }

    if (
      form.max_order_value &&
      Number(form.max_order_value) <= Number(form.min_order_value)
    ) {
      setFormError(
        "Maximum order value must be greater than minimum order value."
      );
      return;
    }

    if (
      form.estimated_min_days !== "" &&
      form.estimated_max_days !== "" &&
      Number(form.estimated_min_days) >
        Number(form.estimated_max_days)
    ) {
      setFormError(
        "Minimum delivery days cannot exceed maximum delivery days."
      );
      return;
    }

    const payload = {
      shipping_method: form.shipping_method,
      zone: form.zone,
      currency: form.currency,
      rate_type: form.rate_type,
      base_charge: String(form.base_charge),
      cod_fee: String(form.cod_fee || "0.00"),
      free_shipping_threshold:
        form.free_shipping_threshold === ""
          ? null
          : String(form.free_shipping_threshold),
      min_order_value: String(form.min_order_value || "0.00"),
      max_order_value:
        form.max_order_value === ""
          ? null
          : String(form.max_order_value),
      is_cod_eligible: form.is_cod_eligible,
      estimated_min_days:
        form.estimated_min_days === ""
          ? null
          : Number(form.estimated_min_days),
      estimated_max_days:
        form.estimated_max_days === ""
          ? null
          : Number(form.estimated_max_days),
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editing) {
        await apiRequest(`${RATE_API}${editing.id}/`, {
          method: "PATCH",
          body: payload,
        });

        setSuccess("Shipping rate updated successfully.");
      } else {
        await apiRequest(RATE_API, {
          method: "POST",
          body: payload,
        });

        setSuccess("Shipping rate created successfully.");
      }

      setModal(false);
      setEditing(null);
      setForm(emptyForm);

      await loadData();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (rate) => {
    const nextStatus = !rate.is_active;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} this shipping rate?`
    );

    if (!confirmed) return;

    try {
      setActionId(rate.id);
      setError("");
      setSuccess("");

      const action = nextStatus ? "activate" : "deactivate";

      await apiRequest(`${RATE_API}${rate.id}/${action}/`, {
        method: "POST",
      });

      setSuccess(
        `Shipping rate ${nextStatus ? "activated" : "deactivated"} successfully.`
      );

      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId(null);
    }
  };

  const filtered = rates.filter((rate) => {
    const method = getMethodName(rate.shipping_method);
    const zone = getZoneName(rate.zone);

    return (
      `${method} ${zone} ${rate.rate_type} ${rate.currency}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (filter === "All" ||
        (filter === "Active" && rate.is_active) ||
        (filter === "Inactive" && !rate.is_active))
    );
  });

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Shipping Rates
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Configure delivery charges based on shipping zones and order values.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => openModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus size={17} />
            Add Rate
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat
          title="Total Rate Rules"
          value={loading ? "—" : rates.length}
        />

        <Stat
          title="Active Rates"
          value={loading ? "—" : activeCount}
          color="text-green-600"
        />

        <Stat
          title="Starting Rate"
          value={loading ? "—" : startingRate}
        />
      </div>

      {/* Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row">
          <div>
            <h2 className="font-bold text-gray-900">
              All Shipping Rates
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {filtered.length} rates found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rates..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Rate Type</th>
                <th className="px-5 py-4">Method</th>
                <th className="px-5 py-4">Zone</th>
                <th className="px-5 py-4">Currency</th>
                <th className="px-5 py-4">Base Charge</th>
                <th className="px-5 py-4">COD Fee</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-10 text-center">
                    <RefreshCw
                      size={20}
                      className="mx-auto animate-spin text-red-600"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading shipping rates...
                    </p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="p-10 text-center text-sm text-gray-500"
                  >
                    No shipping rates found.
                  </td>
                </tr>
              ) : (
                filtered.map((rate) => (
                  <tr key={rate.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {rate.rate_type === "ORDER_VALUE_SLAB"
                          ? "Order Value Slab"
                          : "Flat Rate"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {rate.rate_type}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {getMethodName(rate.shipping_method)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                        <MapPin size={14} />
                        {getZoneName(rate.zone)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {rate.currency || "INR"}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                      {rate.currency || "INR"} {rate.base_charge}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {rate.currency || "INR"} {rate.cod_fee || "0.00"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge active={rate.is_active} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openModal(rate)}
                          title="Edit rate"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => toggleStatus(rate)}
                          disabled={actionId === rate.id}
                          title={
                            rate.is_active
                              ? "Deactivate rate"
                              : "Activate rate"
                          }
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          {actionId === rate.id ? (
                            <RefreshCw
                              size={16}
                              className="animate-spin"
                            />
                          ) : rate.is_active ? (
                            <XCircle size={16} />
                          ) : (
                            <CheckCircle2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form
            onSubmit={saveRate}
            className="my-5 max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                {editing ? "Edit Shipping Rate" : "Add Shipping Rate"}
              </h3>

              <button
                type="button"
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <Field label="Shipping Method">
              <select
                required
                value={form.shipping_method}
                onChange={(e) =>
                  updateField("shipping_method", e.target.value)
                }
                className={inputClass}
              >
                <option value="">Select shipping method</option>

                {methods.map((method) => (
                  <option key={method.id} value={method.id}>
                    {method.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Shipping Zone">
              <select
                required
                value={form.zone}
                onChange={(e) => updateField("zone", e.target.value)}
                className={inputClass}
              >
                <option value="">Select shipping zone</option>

                {zones.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Rate Type">
                <select
                  value={form.rate_type}
                  onChange={(e) =>
                    updateField("rate_type", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="FLAT">Flat Rate</option>
                  <option value="ORDER_VALUE_SLAB">
                    Order Value Slab
                  </option>
                </select>
              </Field>

              <Field label="Currency">
                <select
                  value={form.currency}
                  onChange={(e) =>
                    updateField("currency", e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Base Charge">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.base_charge}
                  onChange={(e) =>
                    updateField("base_charge", e.target.value)
                  }
                  className={inputClass}
                />
              </Field>

              <Field label="COD Fee">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.cod_fee}
                  onChange={(e) =>
                    updateField("cod_fee", e.target.value)
                  }
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Minimum Order Value">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.min_order_value}
                  onChange={(e) =>
                    updateField("min_order_value", e.target.value)
                  }
                  className={inputClass}
                />
              </Field>

              <Field label="Maximum Order Value">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.max_order_value}
                  onChange={(e) =>
                    updateField("max_order_value", e.target.value)
                  }
                  placeholder="No maximum"
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Free Shipping Threshold">
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.free_shipping_threshold}
                onChange={(e) =>
                  updateField("free_shipping_threshold", e.target.value)
                }
                placeholder="Optional"
                className={inputClass}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Minimum Delivery Days">
                <input
                  type="number"
                  min="0"
                  value={form.estimated_min_days}
                  onChange={(e) =>
                    updateField("estimated_min_days", e.target.value)
                  }
                  className={inputClass}
                />
              </Field>

              <Field label="Maximum Delivery Days">
                <input
                  type="number"
                  min="0"
                  value={form.estimated_max_days}
                  onChange={(e) =>
                    updateField("estimated_max_days", e.target.value)
                  }
                  className={inputClass}
                />
              </Field>
            </div>

            <label className="flex items-center gap-3 rounded-xl border border-gray-200 p-4">
              <input
                type="checkbox"
                checked={form.is_cod_eligible}
                onChange={(e) =>
                  updateField("is_cod_eligible", e.target.checked)
                }
                className="h-4 w-4 accent-red-600"
              />

              <span className="text-sm font-medium text-gray-700">
                Cash on Delivery eligible
              </span>
            </label>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700"
              >
                Cancel
              </button>

              <button
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {saving && (
                  <RefreshCw size={16} className="animate-spin" />
                )}

                {saving
                  ? "Saving..."
                  : editing
                    ? "Update Rate"
                    : "Save Rate"}
              </button>
            </div>
          </form>
        </div>
      )}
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
