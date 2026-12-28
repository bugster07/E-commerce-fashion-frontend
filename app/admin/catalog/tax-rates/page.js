
"use client";

import { useState } from "react";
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
} from "lucide-react";

const initialTaxRates = [
  {
    id: 1,
    name: "GST 5%",
    code: "GST5",
    percentage: 5,
    region: "India",
    type: "GST",
    description: "Essential goods",
    inclusive: false,
    status: "Active",
  },
  {
    id: 2,
    name: "GST 12%",
    code: "GST12",
    percentage: 12,
    region: "India",
    type: "GST",
    description: "Processed food and other goods",
    inclusive: false,
    status: "Active",
  },
  {
    id: 3,
    name: "GST 18%",
    code: "GST18",
    percentage: 18,
    region: "India",
    type: "GST",
    description: "Standard goods and services",
    inclusive: true,
    status: "Active",
  },
  {
    id: 4,
    name: "GST 28%",
    code: "GST28",
    percentage: 28,
    region: "India",
    type: "GST",
    description: "Luxury and specified goods",
    inclusive: false,
    status: "Inactive",
  },
];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";

const emptyForm = {
  name: "",
  code: "",
  percentage: "",
  region: "India",
  type: "GST",
  description: "",
  inclusive: false,
  status: "Active",
};

export default function TaxRatesPage() {
  const [taxRates, setTaxRates] = useState(initialTaxRates);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filteredRates = taxRates.filter((rate) => {
    const matchesSearch =
      `${rate.name} ${rate.code} ${rate.region}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || rate.status === filter;

    return matchesSearch && matchesFilter;
  });

  const openModal = (rate = null) => {
    setEditing(rate);
    setForm(rate ? { ...rate } : { ...emptyForm });
    setModal(true);
  };

  const closeModal = () => {
    setModal(false);
    setEditing(null);
    setForm({ ...emptyForm });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const percentage = Number(form.percentage);
    const cleanCode = form.code.trim().toUpperCase();

    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      alert("Please enter a valid tax percentage between 0 and 100.");
      return;
    }

    const duplicateCode = taxRates.some(
      (rate) =>
        rate.code.toLowerCase() === cleanCode.toLowerCase() &&
        rate.id !== editing?.id
    );

    if (duplicateCode) {
      alert("This tax code already exists.");
      return;
    }

    const updatedRate = {
      ...form,
      code: cleanCode,
      percentage,
    };

    if (editing) {
      setTaxRates((prev) =>
        prev.map((rate) =>
          rate.id === editing.id
            ? { ...updatedRate, id: rate.id }
            : rate
        )
      );
    } else {
      setTaxRates((prev) => [
        ...prev,
        { ...updatedRate, id: Date.now() },
      ]);
    }

    closeModal();
  };

  const deleteRate = (id) => {
    if (window.confirm("Are you sure you want to delete this tax rate?")) {
      setTaxRates((prev) =>
        prev.filter((rate) => rate.id !== id)
      );
    }
  };

  const activeCount = taxRates.filter(
    (rate) => rate.status === "Active"
  ).length;

  const averageTax =
    taxRates.length > 0
      ? (
          taxRates.reduce(
            (total, rate) => total + Number(rate.percentage),
            0
          ) / taxRates.length
        ).toFixed(1)
      : "0";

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

        <button
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <Plus size={17} />
          Add Tax Rate
        </button>
      </div>

      {/* Preview Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <strong>Preview Mode:</strong> Tax rate changes are stored in
        temporary frontend state and are not saved to the backend.
      </div>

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
          value={taxRates.length - activeCount}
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
          <table className="w-full min-w-[900px] text-left">

            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Tax Name</th>
                <th className="px-5 py-4">Tax Code</th>
                <th className="px-5 py-4">Rate</th>
                <th className="px-5 py-4">Region</th>
                <th className="px-5 py-4">Tax Type</th>
                <th className="px-5 py-4">Price Type</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredRates.map((rate) => (
                <tr
                  key={rate.id}
                  className="transition hover:bg-gray-50"
                >
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900">
                      {rate.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {rate.description}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-gray-100 px-2.5 py-1 font-mono text-xs text-gray-700">
                      {rate.code}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-sm font-bold text-gray-900">
                      {rate.percentage}%
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {rate.region}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-600">
                    {rate.type}
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                      rate.inclusive
                        ? "bg-blue-50 text-blue-700"
                        : "bg-purple-50 text-purple-700"
                    }`}>
                      {rate.inclusive ? "Inclusive" : "Exclusive"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      rate.status === "Active"
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}>
                      {rate.status}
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
                        onClick={() => deleteRate(rate.id)}
                        title="Delete tax rate"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredRates.length === 0 && (
                <tr>
                  <td colSpan="8" className="p-12 text-center">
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
                  Configure tax details and pricing preferences.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <Field label="Tax Name">
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="e.g. GST 18%"
                className={inputClass}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Tax Code">
                <input
                  required
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value.toUpperCase() })
                  }
                  placeholder="GST18"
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
                  value={form.percentage}
                  onChange={(e) =>
                    setForm({ ...form, percentage: e.target.value })
                  }
                  placeholder="18"
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Region">
                <select
                  value={form.region}
                  onChange={(e) =>
                    setForm({ ...form, region: e.target.value })
                  }
                  className={inputClass}
                >
                  <option>India</option>
                  <option>International</option>
                </select>
              </Field>

              <Field label="Tax Type">
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value })
                  }
                  className={inputClass}
                >
                  <option>GST</option>
                  <option>IGST</option>
                  <option>CGST</option>
                  <option>SGST</option>
                  <option>Other</option>
                </select>
              </Field>
            </div>

            <Field label="Description">
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Enter tax description..."
                className={inputClass}
              />
            </Field>

            <Field label="Price Configuration">
              <select
                value={form.inclusive ? "inclusive" : "exclusive"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    inclusive: e.target.value === "inclusive",
                  })
                }
                className={inputClass}
              >
                <option value="exclusive">Tax Exclusive</option>
                <option value="inclusive">Tax Inclusive</option>
              </select>
            </Field>

            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
                className={inputClass}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </Field>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                {editing ? "Update Tax Rate" : "Save Tax Rate"}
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
5