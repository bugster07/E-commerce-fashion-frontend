
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Users,
  Shield,
  Mail,
  Eye,
  Loader2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400";

const emptyForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  password: "",
  role_codes: [],
};

function getErrorMessage(error) {
  if (typeof error === "string") return error;
  if (error?.message) return error.message;
  return "Something went wrong. Please try again.";
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getFullName(staff) {
  return [staff.first_name, staff.last_name].filter(Boolean).join(" ") || "Unnamed";
}

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deactivatingId, setDeactivatingId] = useState(null);

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiRequest("/accounts/staff/");
      setStaff(Array.isArray(response) ? response : response?.results || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const response = await apiRequest("/authorization/roles/");
      const roleList = Array.isArray(response)
        ? response
        : response?.results || [];

      setRoles(roleList.filter((role) => role.is_active !== false));
    } catch (err) {
      setError(`Unable to load roles: ${getErrorMessage(err)}`);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
    fetchRoles();
  }, [fetchStaff, fetchRoles]);

  const filtered = useMemo(() => {
    return staff.filter((item) => {
      const name = getFullName(item);
      const roleNames = (item.roles || [])
        .map((role) => role.name || role.code)
        .join(" ");

      const searchText =
        `${name} ${item.email || ""} ${roleNames}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const isActive = item.is_active !== false;
      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && isActive) ||
        (filter === "Inactive" && !isActive);

      return matchesSearch && matchesFilter;
    });
  }, [staff, search, filter]);

  const activeCount = staff.filter((item) => item.is_active !== false).length;
  const inactiveCount = staff.length - activeCount;

  const openModal = (item = null) => {
    setError("");
    setEditing(item);

    if (item) {
      setForm({
        first_name: item.first_name || "",
        last_name: item.last_name || "",
        email: item.email || "",
        phone: item.phone || "",
        password: "",
        role_codes: (item.roles || []).map((role) => role.code),
      });
    } else {
      setForm(emptyForm);
    }

    setModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModal(false);
    setEditing(null);
    setForm(emptyForm);
    setError("");
  };

  const updateField = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const toggleRole = (code) => {
    setForm((previous) => ({
      ...previous,
      role_codes: previous.role_codes.includes(code)
        ? previous.role_codes.filter((item) => item !== code)
        : [...previous.role_codes, code],
    }));
  };

  const saveStaff = async (event) => {
    event.preventDefault();
    setError("");

    if (form.role_codes.length === 0) {
      setError("Please assign at least one role.");
      return;
    }

    if (!editing && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      phone: form.phone.trim(),
      role_codes: form.role_codes,
    };

    try {
      setSaving(true);

      if (editing) {
        await apiRequest(`/accounts/staff/${editing.id}/`, {
          method: "PATCH",
          body: payload,
        });
      } else {
        await apiRequest("/accounts/staff/", {
          method: "POST",
          body: {
            ...payload,
            email: form.email.trim(),
            password: form.password,
          },
        });
      }

      closeModal();
      await fetchStaff();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deactivateStaff = async (item) => {
    const name = getFullName(item);

    if (
      !window.confirm(
        `Are you sure you want to deactivate ${name}?`
      )
    ) {
      return;
    }

    try {
      setDeactivatingId(item.id);
      setError("");

      await apiRequest(`/accounts/staff/${item.id}/`, {
        method: "DELETE",
      });

      await fetchStaff();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeactivatingId(null);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Staff Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage platform staff members and their assigned roles.
          </p>
        </div>

        <button
          onClick={() => openModal()}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus size={17} />
          Add Staff
        </button>
      </div>

      {/* API Error */}
      {error && !modal && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="ml-3"
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat title="Total Staff" value={staff.length} icon={Users} />
        <Stat title="Active Staff" value={activeCount} icon={Shield} />
        <Stat title="Inactive Staff" value={inactiveCount} icon={Mail} />
      </div>

      {/* Staff Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row">
          <div>
            <h2 className="font-bold text-gray-900">
              All Staff Members
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {filtered.length} staff members found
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
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search staff..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-red-400 sm:w-56"
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Staff Member</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Joined</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center">
                    <Loader2 className="mx-auto animate-spin text-red-600" />
                    <p className="mt-2 text-sm text-gray-500">
                      Loading staff members...
                    </p>
                  </td>
                </tr>
              ) : (
                <>
                  {filtered.map((item) => {
                    const name = getFullName(item);
                    const isActive = item.is_active !== false;
                    const initials = name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <tr key={item.id} className="hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-600">
                              {initials}
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-gray-900">
                                {name}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {item.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1">
                            {(item.roles || []).length > 0 ? (
                              item.roles.map((role) => (
                                <span
                                  key={role.id || role.code}
                                  className="rounded-lg bg-red-50 px-2 py-1 text-xs font-medium text-red-700"
                                >
                                  {role.name || role.code}
                                </span>
                              ))
                            ) : (
                              <span className="text-sm text-gray-400">
                                No role assigned
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.phone || "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {formatDate(item.created_at)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isActive
                                ? "bg-green-50 text-green-700"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <Link
                              href={`/admin/staff/${item.id}`}
                              className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-100"
                              title="View details"
                            >
                              <Eye size={16} />
                            </Link>

                            <button
                              onClick={() => openModal(item)}
                              className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                              title="Edit"
                            >
                              <Pencil size={16} />
                            </button>

                            {isActive && (
                              <button
                                onClick={() => deactivateStaff(item)}
                                disabled={deactivatingId === item.id}
                                className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                                title="Deactivate"
                              >
                                {deactivatingId === item.id ? (
                                  <Loader2 size={16} className="animate-spin" />
                                ) : (
                                  <Trash2 size={16} />
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="p-10 text-center text-sm text-gray-500"
                      >
                        No staff members found.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={saveStaff}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {editing ? "Edit Staff Member" : "Add Staff Member"}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {editing
                    ? "Update staff information and assigned roles."
                    : "Create a staff account and assign roles."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="First Name">
                <input
                  required
                  maxLength={100}
                  value={form.first_name}
                  onChange={(e) => updateField("first_name", e.target.value)}
                  className={inputClass}
                />
              </FormField>

              <FormField label="Last Name">
                <input
                  maxLength={100}
                  value={form.last_name}
                  onChange={(e) => updateField("last_name", e.target.value)}
                  className={inputClass}
                />
              </FormField>
            </div>

            <FormField label="Email Address">
              <input
                required
                type="email"
                disabled={!!editing}
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                className={`${inputClass} disabled:bg-gray-100 disabled:text-gray-500`}
              />
            </FormField>

            <FormField label="Phone Number">
              <input
                type="tel"
                maxLength={16}
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className={inputClass}
              />
            </FormField>

            {!editing && (
              <FormField label="Password">
                <input
                  required
                  type="password"
                  minLength={8}
                  value={form.password}
                  onChange={(e) => updateField("password", e.target.value)}
                  placeholder="Minimum 8 characters"
                  className={inputClass}
                />
              </FormField>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Assign Roles
              </label>

              <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-gray-200 p-3">
                {roles.length > 0 ? (
                  roles.map((role) => (
                    <label
                      key={role.id}
                      className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={form.role_codes.includes(role.code)}
                        onChange={() => toggleRole(role.code)}
                        className="mt-1 accent-red-600"
                      />

                      <span>
                        <span className="block text-sm font-semibold text-gray-800">
                          {role.name}
                        </span>
                        {role.description && (
                          <span className="mt-0.5 block text-xs text-gray-500">
                            {role.description}
                          </span>
                        )}
                      </span>
                    </label>
                  ))
                ) : (
                  <p className="p-3 text-sm text-gray-500">
                    No roles available. Check your role API permissions.
                  </p>
                )}
              </div>

              <p className="mt-2 text-xs text-gray-500">
                {form.role_codes.length} role(s) selected
              </p>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || roles.length === 0}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                {saving
                  ? "Saving..."
                  : editing
                    ? "Update Staff"
                    : "Create Staff"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function Stat({ title, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <Icon size={21} className="text-red-600" />
      </div>
      <p className="mt-3 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
