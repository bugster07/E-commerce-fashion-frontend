
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ReceiptIndianRupee,
  Percent,
  CheckCircle2,
  IndianRupee,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const TAX_RATES_API = "catalog/tax-rates/";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";

const emptyForm = {
  name: "",
  code: "",
  rate_percentage: "",
  hsn_sac_code: "",
  is_active: true,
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

function normalizeRate(rate) {
  return {
    id: rate.id,
    name: rate.name || "",
    code: rate.code || "",
    rate_percentage: rate.rate_percentage ?? "0",
    hsn_sac_code: rate.hsn_sac_code || "",
    is_active: Boolean(rate.is_active),
  };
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

function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
          <Icon size={20} />
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

export default function TaxRatesPage() {
  const [taxRates, setTaxRates] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchTaxRates = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest(
        `${TAX_RATES_API}?page_size=100&ordering=name`
      );

      setTaxRates(getList(response).map(normalizeRate));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTaxRates();
  }, [fetchTaxRates]);

  const filteredRates = useMemo(() => {
    return taxRates.filter((rate) => {
      const matchesSearch = [
        rate.name,
        rate.code,
        rate.hsn_sac_code,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && rate.is_active) ||
        (filter === "Inactive" && !rate.is_active);

      return matchesSearch && matchesFilter;
    });
  }, [taxRates, search, filter]);

  const activeCount = taxRates.filter((rate) => rate.is_active).length;

  const inactiveCount = taxRates.length - activeCount;

  const averageTax =
    taxRates.length > 0
      ? (
          taxRates.reduce(
            (total, rate) =>
              total + Number(rate.rate_percentage || 0),
            0
          ) / taxRates.length
        ).toFixed(1)
      : "0";

  const openModal = (rate = null) => {
    setEditing(rate);
    setModalError("");

    setForm(
      rate
        ? {
            name: rate.name,
            code: rate.code,
            rate_percentage: String(rate.rate_percentage),
            hsn_sac_code: rate.hsn_sac_code,
            is_active: rate.is_active,
          }
        : { ...emptyForm }
    );

    setModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModal(false);
    setEditing(null);
    setForm({ ...emptyForm });
    setModalError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setModalError("");

    const percentage = Number(form.rate_percentage);
    const cleanName = form.name.trim();
    const cleanCode = form.code.trim().toLowerCase();
    const cleanHsn = form.hsn_sac_code.trim();

    if (!cleanName) {
      setModalError("Please enter a tax name.");
      return;
    }

    if (
      !Number.isFinite(percentage) ||
      percentage < 0 ||
      percentage > 100
    ) {
      setModalError(
        "Please enter a valid tax percentage between 0 and 100."
      );
      return;
    }

    const payload = {
      name: cleanName,
      code: cleanCode,
      rate_percentage: percentage.toFixed(2),
      hsn_sac_code: cleanHsn,
      is_active: Boolean(form.is_active),
    };

    setSaving(true);

    try {
      if (editing) {
        await apiRequest(`${TAX_RATES_API}${editing.id}/`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        await apiRequest(TAX_RATES_API, {
          method: "POST",
          body: payload,
        });
      }

      closeModal();
      await fetchTaxRates();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteRate = async (rate) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${rate.name}"?`
    );

    if (!confirmed) return;

    setDeletingId(rate.id);
    setError("");

    try {
      await apiRequest(`${TAX_RATES_API}${rate.id}/`, {
        method: "DELETE",
      });

      await fetchTaxRates();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Tax Rates
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage GST rates and tax configurations for your products.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchTaxRates}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => openModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <Plus size={17} />
            Add Tax Rate
          </button>
        </div>
      </div>

      {/* API Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold">Unable to complete the request</p>
          <p className="mt-1 break-words">{error}</p>
          <button
            onClick={fetchTaxRates}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Tax Rates"
          value={taxRates.length}
          icon={ReceiptIndianRupee}
        />

        <StatCard
          title="Active Rates"
          value={activeCount}
          icon={CheckCircle2}
        />

        <StatCard
          title="Inactive Rates"
          value={inactiveCount}
          icon={Percent}
        />

        <StatCard
          title="Average Tax"
          value={`${averageTax}%`}
          icon={IndianRupee}
        />
      </div>

      {/* Tax Rate Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              All Tax Rates
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {filteredRates.length} tax rates found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tax rates..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-60"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-red-400"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Tax Name</th>
                <th className="px-5 py-4">Tax Code</th>
                <th className="px-5 py-4">Rate</th>
                <th className="px-5 py-4">HSN/SAC Code</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-12 text-center">
                    <RefreshCw
                      size={25}
                      className="mx-auto animate-spin text-red-500"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading tax rates...
                    </p>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredRates.map((rate) => (
                    <tr
                      key={rate.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-900">
                          {rate.name}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-gray-100 px-2.5 py-1 font-mono text-xs text-gray-700">
                          {rate.code || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-bold text-gray-900">
                          {Number(rate.rate_percentage).toFixed(2)}%
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {rate.hsn_sac_code || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            rate.is_active
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {rate.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openModal(rate)}
                            title="Edit tax rate"
                            className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => deleteRate(rate)}
                            disabled={deletingId === rate.id}
                            title="Delete tax rate"
                            className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            {deletingId === rate.id ? (
                              <RefreshCw
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredRates.length === 0 && (
                    <tr>
                      <td colSpan="6" className="p-12 text-center">
                        <ReceiptIndianRupee
                          size={32}
                          className="mx-auto text-gray-300"
                        />
                        <p className="mt-3 text-sm font-semibold text-gray-700">
                          No tax rates found
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Try changing your search or filters.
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

      {/* Add/Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSubmit}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {editing ? "Edit Tax Rate" : "Add Tax Rate"}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Configure tax details for your products.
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
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {modalError}
              </div>
            )}

            <Field label="Tax Name">
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. GST 18%"
                className={inputClass}
              />
            </Field>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Tax Code">
                <input
                  maxLength={60}
                  value={form.code}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      code: e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9_-]/g, ""),
                    })
                  }
                  placeholder="gst_18"
                  className={inputClass}
                />
              </Field>

              <Field label="Tax Percentage (%)">
                <input
                  required
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.rate_percentage}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      rate_percentage: e.target.value,
                    })
                  }
                  placeholder="18.00"
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="HSN/SAC Code (Optional)">
              <input
                maxLength={20}
                value={form.hsn_sac_code}
                onChange={(e) =>
                  setForm({
                    ...form,
                    hsn_sac_code: e.target.value,
                  })
                }
                placeholder="Enter HSN/SAC code"
                className={inputClass}
              />
            </Field>

            <Field label="Status">
              <select
                value={form.is_active ? "active" : "inactive"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    is_active: e.target.value === "active",
                  })
                }
                className={inputClass}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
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
                  : editing
                    ? "Update Tax Rate"
                    : "Save Tax Rate"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
