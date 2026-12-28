
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  X,
  Globe,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MapPin,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const ZONE_API = "/shipping/zones/";
const RULE_API = "/shipping/zone-rules/";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

const emptyForm = {
  name: "",
  code: "",
  description: "",
  priority: 100,
};

function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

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

function Stat({ title, value, color = "text-gray-900" }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <Globe size={20} className="text-red-600" />
      </div>

      <p className={`mt-3 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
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

export default function ShippingZonesPage() {
  const [zones, setZones] = useState([]);
  const [rules, setRules] = useState([]);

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
        ordering: "-priority",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (filter === "Active") {
        params.set("is_active", "true");
      }

      if (filter === "Inactive") {
        params.set("is_active", "false");
      }

      const [zoneResponse, ruleResponse] = await Promise.all([
        apiRequest(`${ZONE_API}?${params.toString()}`),
        apiRequest(`${RULE_API}?page_size=100`),
      ]);

      setZones(normalizeList(zoneResponse));
      setRules(normalizeList(ruleResponse));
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
    () => zones.filter((zone) => zone.is_active).length,
    [zones]
  );

  const inactiveCount = zones.length - activeCount;

  const getRuleCount = (zoneId) =>
    rules.filter((rule) => rule.zone === zoneId).length;

  const openModal = (zone = null) => {
    setEditing(zone);
    setFormError("");
    setError("");
    setSuccess("");

    setForm(
      zone
        ? {
            name: zone.name || "",
            code: zone.code || "",
            description: zone.description || "",
            priority: zone.priority ?? 100,
          }
        : emptyForm
    );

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

  const saveZone = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Zone name is required.");
      return;
    }

    if (Number(form.priority) < 0) {
      setFormError("Priority cannot be negative.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      code: form.code.trim(),
      description: form.description.trim(),
      priority: Number(form.priority),
    };

    // Do not send is_active during creation.
    // The backend creates an inactive zone when activate permission
    // is not included in the create operation.

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editing) {
        await apiRequest(`${ZONE_API}${editing.id}/`, {
          method: "PATCH",
          body: payload,
        });

        setSuccess("Shipping zone updated successfully.");
      } else {
        await apiRequest(ZONE_API, {
          method: "POST",
          body: payload,
        });

        setSuccess(
          "Shipping zone created successfully. Activate it when ready."
        );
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

  const toggleStatus = async (zone) => {
    const nextStatus = !zone.is_active;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} "${zone.name}"?`
    );

    if (!confirmed) return;

    try {
      setActionId(zone.id);
      setError("");
      setSuccess("");

      const action = nextStatus ? "activate" : "deactivate";

      await apiRequest(`${ZONE_API}${zone.id}/${action}/`, {
        method: "POST",
      });

      setSuccess(
        `Zone ${nextStatus ? "activated" : "deactivated"} successfully.`
      );

      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Shipping Zones
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage geographical delivery regions and their priorities.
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
            Add Zone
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
          title="Total Zones"
          value={loading ? "—" : zones.length}
        />

        <Stat
          title="Active Zones"
          value={loading ? "—" : activeCount}
          color="text-green-600"
        />

        <Stat
          title="Inactive Zones"
          value={loading ? "—" : inactiveCount}
          color="text-gray-600"
        />
      </div>

      {/* Zones Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              All Shipping Zones
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {zones.length} zones found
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
                placeholder="Search zones..."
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
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Zone</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4">Priority</th>
                <th className="px-5 py-4">Zone Rules</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center">
                    <RefreshCw
                      size={20}
                      className="mx-auto animate-spin text-red-600"
                    />

                    <p className="mt-3 text-sm text-gray-500">
                      Loading shipping zones...
                    </p>
                  </td>
                </tr>
              ) : zones.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-10 text-center text-sm text-gray-500"
                  >
                    No shipping zones found.
                  </td>
                </tr>
              ) : (
                zones.map((zone) => (
                  <tr key={zone.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {zone.name}
                      </p>

                      <code className="mt-1 inline-block text-xs text-gray-500">
                        {zone.code || "—"}
                      </code>
                    </td>

                    <td className="max-w-xs px-5 py-4 text-sm text-gray-600">
                      <p className="line-clamp-2">
                        {zone.description || "No description"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-gray-700">
                      {zone.priority ?? 100}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-sm text-gray-600">
                        <MapPin size={15} className="text-red-500" />
                        {getRuleCount(zone.id)} rules
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge active={zone.is_active} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openModal(zone)}
                          title="Edit zone"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => toggleStatus(zone)}
                          disabled={actionId === zone.id}
                          title={
                            zone.is_active
                              ? "Deactivate zone"
                              : "Activate zone"
                          }
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          {actionId === zone.id ? (
                            <RefreshCw
                              size={16}
                              className="animate-spin"
                            />
                          ) : zone.is_active ? (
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

      {/* Add / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form
            onSubmit={saveZone}
            className="my-5 max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                {editing ? "Edit Zone" : "Add Shipping Zone"}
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

            <Field label="Zone Name">
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. North India Zone"
                className={inputClass}
              />
            </Field>

            <Field label="Zone Code">
              <input
                maxLength={64}
                value={form.code}
                onChange={(e) => updateField("code", e.target.value)}
                placeholder="e.g. NORTH_INDIA"
                className={inputClass}
              />

              <p className="mt-1 text-xs text-gray-400">
                Optional. Leave blank to let the backend generate it.
              </p>
            </Field>

            <Field label="Description">
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
                placeholder="Describe the geographical coverage of this zone..."
                className={inputClass}
              />
            </Field>

            <Field label="Priority">
              <input
                type="number"
                min="0"
                required
                value={form.priority}
                onChange={(e) =>
                  updateField("priority", e.target.value)
                }
                className={inputClass}
              />

              <p className="mt-1 text-xs text-gray-400">
                Higher-priority zones can take precedence during zone evaluation.
              </p>
            </Field>

            <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-700">
              Country, state, city and PIN-code coverage is configured
              separately through Shipping Zone Rules.
            </div>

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
                    ? "Update Zone"
                    : "Save Zone"}
              </button>
            </div>
          </form>
        </div>
      )}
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
