
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  X,
  MapPin,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Globe,
  Route,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const RULE_API = "/shipping/zone-rules/";
const ZONE_API = "/shipping/zones/";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

const emptyForm = {
  zone: "",
  country: "India",
  state: "",
  city: "",
  match_type: "EXACT_POSTAL",
  postal_code: "",
  postal_range_start: "",
  postal_range_end: "",
  is_serviceable: true,
  cod_allowed: true,
  estimated_min_days_override: "",
  estimated_max_days_override: "",
};

const matchTypeLabels = {
  EXACT_POSTAL: "Exact PIN Code",
  POSTAL_PREFIX: "PIN Code Prefix",
  POSTAL_RANGE: "PIN Code Range",
  COUNTRY_STATE: "Country / State / City",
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
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <Route size={20} className="text-red-600" />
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

export default function ZoneRulesPage() {
  const [rules, setRules] = useState([]);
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

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (filter === "Active") {
        params.set("is_active", "true");
      }

      if (filter === "Inactive") {
        params.set("is_active", "false");
      }

      const [ruleResponse, zoneResponse] = await Promise.all([
        apiRequest(`${RULE_API}?${params.toString()}`),
        apiRequest(`${ZONE_API}?page_size=100`),
      ]);

      setRules(normalizeList(ruleResponse));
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
    () => rules.filter((rule) => rule.is_active).length,
    [rules]
  );

  const serviceableCount = useMemo(
    () => rules.filter((rule) => rule.is_serviceable).length,
    [rules]
  );

  const getZoneName = (zoneId) =>
    zones.find((zone) => zone.id === zoneId)?.name || "Unknown zone";

  const getDestination = (rule) => {
    switch (rule.match_type) {
      case "EXACT_POSTAL":
        return `PIN: ${rule.postal_code || "—"}`;

      case "POSTAL_PREFIX":
        return `PIN prefix: ${rule.postal_code || "—"}`;

      case "POSTAL_RANGE":
        return `${rule.postal_range_start || "—"} – ${
          rule.postal_range_end || "—"
        }`;

      case "COUNTRY_STATE":
        return [
          rule.country,
          rule.state,
          rule.city,
        ]
          .filter(Boolean)
          .join(", ");

      default:
        return "—";
    }
  };

  const openModal = (item = null) => {
    setEditing(item);
    setFormError("");
    setError("");
    setSuccess("");

    if (item) {
      setForm({
        zone: item.zone || "",
        country: item.country || "India",
        state: item.state || "",
        city: item.city || "",
        match_type: item.match_type || "EXACT_POSTAL",
        postal_code: item.postal_code || "",
        postal_range_start: item.postal_range_start || "",
        postal_range_end: item.postal_range_end || "",
        is_serviceable: Boolean(item.is_serviceable),
        cod_allowed: Boolean(item.cod_allowed),
        estimated_min_days_override:
          item.estimated_min_days_override ?? "",
        estimated_max_days_override:
          item.estimated_max_days_override ?? "",
      });
    } else {
      setForm({
        ...emptyForm,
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

  const saveRule = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.zone) {
      setFormError("Please select a shipping zone.");
      return;
    }

    if (!form.country.trim()) {
      setFormError("Country is required.");
      return;
    }

    if (
      form.match_type === "EXACT_POSTAL" ||
      form.match_type === "POSTAL_PREFIX"
    ) {
      if (!form.postal_code.trim()) {
        setFormError("Please enter a PIN code or PIN prefix.");
        return;
      }
    }

    if (form.match_type === "POSTAL_RANGE") {
      if (
        !form.postal_range_start.trim() ||
        !form.postal_range_end.trim()
      ) {
        setFormError("Please enter both PIN range values.");
        return;
      }

      if (
        Number(form.postal_range_end) <
        Number(form.postal_range_start)
      ) {
        setFormError("Ending PIN must be greater than starting PIN.");
        return;
      }
    }

    if (
      form.estimated_min_days_override !== "" &&
      form.estimated_max_days_override !== "" &&
      Number(form.estimated_min_days_override) >
        Number(form.estimated_max_days_override)
    ) {
      setFormError("Minimum delivery days cannot exceed maximum days.");
      return;
    }

    const payload = {
      zone: form.zone,
      country: form.country.trim(),
      state: form.state.trim(),
      city: form.city.trim(),
      match_type: form.match_type,
      postal_code:
        form.match_type === "EXACT_POSTAL" ||
        form.match_type === "POSTAL_PREFIX"
          ? form.postal_code.trim()
          : "",
      postal_range_start:
        form.match_type === "POSTAL_RANGE"
          ? form.postal_range_start.trim()
          : "",
      postal_range_end:
        form.match_type === "POSTAL_RANGE"
          ? form.postal_range_end.trim()
          : "",
      is_serviceable: form.is_serviceable,
      cod_allowed: form.cod_allowed,
      estimated_min_days_override:
        form.estimated_min_days_override === ""
          ? null
          : Number(form.estimated_min_days_override),
      estimated_max_days_override:
        form.estimated_max_days_override === ""
          ? null
          : Number(form.estimated_max_days_override),
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editing) {
        await apiRequest(`${RULE_API}${editing.id}/`, {
          method: "PATCH",
          body: payload,
        });

        setSuccess("Shipping zone rule updated successfully.");
      } else {
        // Create without is_active; backend creates inactive
        // unless the user also has activation permission.
        await apiRequest(RULE_API, {
          method: "POST",
          body: payload,
        });

        setSuccess(
          "Shipping zone rule created successfully. Activate it when ready."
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

  const toggleStatus = async (rule) => {
    const nextStatus = !rule.is_active;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} this zone rule?`
    );

    if (!confirmed) return;

    try {
      setActionId(rule.id);
      setError("");
      setSuccess("");

      const action = nextStatus ? "activate" : "deactivate";

      await apiRequest(`${RULE_API}${rule.id}/${action}/`, {
        method: "POST",
      });

      setSuccess(
        `Zone rule ${nextStatus ? "activated" : "deactivated"} successfully.`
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
            Shipping Zone Rules
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Configure delivery coverage, PIN-code matching and COD eligibility.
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
            Add Zone Rule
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
          title="Total Rules"
          value={loading ? "—" : rules.length}
        />

        <Stat
          title="Active Rules"
          value={loading ? "—" : activeCount}
          color="text-green-600"
        />

        <Stat
          title="Serviceable Rules"
          value={loading ? "—" : serviceableCount}
          color="text-blue-600"
        />
      </div>

      {/* Rules Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              All Zone Rules
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {rules.length} rules found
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
                placeholder="Search rules..."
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
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Destination</th>
                <th className="px-5 py-4">Zone</th>
                <th className="px-5 py-4">Match Type</th>
                <th className="px-5 py-4">Serviceability</th>
                <th className="px-5 py-4">COD</th>
                <th className="px-5 py-4">Delivery Days</th>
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
                      Loading zone rules...
                    </p>
                  </td>
                </tr>
              ) : rules.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="p-10 text-center text-sm text-gray-500"
                  >
                    No zone rules found.
                  </td>
                </tr>
              ) : (
                rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {getDestination(rule)}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {[rule.state, rule.city]
                          .filter(Boolean)
                          .join(", ") || rule.country}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                        <MapPin size={14} />
                        {getZoneName(rule.zone)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {matchTypeLabels[rule.match_type] || rule.match_type}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          rule.is_serviceable
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {rule.is_serviceable
                          ? "Serviceable"
                          : "Not Serviceable"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {rule.cod_allowed ? "Allowed" : "Not Allowed"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {rule.estimated_min_days_override ??
                        "—"}{" "}
                      –{" "}
                      {rule.estimated_max_days_override ??
                        "—"}{" "}
                      days
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge active={rule.is_active} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openModal(rule)}
                          title="Edit rule"
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => toggleStatus(rule)}
                          disabled={actionId === rule.id}
                          title={
                            rule.is_active
                              ? "Deactivate rule"
                              : "Activate rule"
                          }
                          className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          {actionId === rule.id ? (
                            <RefreshCw
                              size={16}
                              className="animate-spin"
                            />
                          ) : rule.is_active ? (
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
            onSubmit={saveRule}
            className="my-5 max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                {editing ? "Edit Zone Rule" : "Add Zone Rule"}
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

            <Field label="Country">
              <input
                required
                maxLength={100}
                value={form.country}
                onChange={(e) => updateField("country", e.target.value)}
                placeholder="India"
                className={inputClass}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="State">
                <input
                  maxLength={100}
                  value={form.state}
                  onChange={(e) => updateField("state", e.target.value)}
                  placeholder="Uttar Pradesh"
                  className={inputClass}
                />
              </Field>

              <Field label="City">
                <input
                  maxLength={100}
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  placeholder="Jhansi"
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Matching Strategy">
              <select
                value={form.match_type}
                onChange={(e) =>
                  updateField("match_type", e.target.value)
                }
                className={inputClass}
              >
                <option value="EXACT_POSTAL">Exact PIN Code</option>
                <option value="POSTAL_PREFIX">PIN Code Prefix</option>
                <option value="POSTAL_RANGE">PIN Code Range</option>
                <option value="COUNTRY_STATE">
                  Country / State / City
                </option>
              </select>
            </Field>

            {(form.match_type === "EXACT_POSTAL" ||
              form.match_type === "POSTAL_PREFIX") && (
              <Field
                label={
                  form.match_type === "EXACT_POSTAL"
                    ? "PIN Code"
                    : "PIN Code Prefix"
                }
              >
                <input
                  required
                  maxLength={20}
                  value={form.postal_code}
                  onChange={(e) =>
                    updateField("postal_code", e.target.value)
                  }
                  placeholder={
                    form.match_type === "EXACT_POSTAL"
                      ? "e.g. 284001"
                      : "e.g. 284"
                  }
                  className={inputClass}
                />
              </Field>
            )}

            {form.match_type === "POSTAL_RANGE" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Starting PIN">
                  <input
                    required
                    maxLength={20}
                    value={form.postal_range_start}
                    onChange={(e) =>
                      updateField("postal_range_start", e.target.value)
                    }
                    placeholder="284001"
                    className={inputClass}
                  />
                </Field>

                <Field label="Ending PIN">
                  <input
                    required
                    maxLength={20}
                    value={form.postal_range_end}
                    onChange={(e) =>
                      updateField("postal_range_end", e.target.value)
                    }
                    placeholder="284099"
                    className={inputClass}
                  />
                </Field>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Field label="Minimum Delivery Days">
                <input
                  type="number"
                  min="0"
                  value={form.estimated_min_days_override}
                  onChange={(e) =>
                    updateField(
                      "estimated_min_days_override",
                      e.target.value
                    )
                  }
                  placeholder="Optional"
                  className={inputClass}
                />
              </Field>

              <Field label="Maximum Delivery Days">
                <input
                  type="number"
                  min="0"
                  value={form.estimated_max_days_override}
                  onChange={(e) =>
                    updateField(
                      "estimated_max_days_override",
                      e.target.value
                    )
                  }
                  placeholder="Optional"
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="space-y-3 rounded-xl border border-gray-200 p-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.is_serviceable}
                  onChange={(e) =>
                    updateField("is_serviceable", e.target.checked)
                  }
                  className="h-4 w-4 accent-red-600"
                />

                <span className="text-sm font-medium text-gray-700">
                  This location is serviceable
                </span>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={form.cod_allowed}
                  onChange={(e) =>
                    updateField("cod_allowed", e.target.checked)
                  }
                  className="h-4 w-4 accent-red-600"
                />

                <span className="text-sm font-medium text-gray-700">
                  Cash on Delivery is allowed
                </span>
              </label>
            </div>

            <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-700">
              Delivery charges and shipping methods are configured
              separately in Shipping Rates and Shipping Methods.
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
                    ? "Update Rule"
                    : "Save Rule"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
