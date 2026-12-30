"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  ShieldCheck,
  LockKeyhole,
  Users,
  Plus,
  Trash2,
  X,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

const errText = (error) =>
  error?.message || "Something went wrong. Please try again.";

const extractResults = (data) =>
  Array.isArray(data) ? data : data?.results || [];

const EMPTY_FORM = {
  name: "",
  code: "",
  description: "",
  is_active: true,
};

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState([]);
  const [roles, setRoles] = useState([]);

  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [roleLoading, setRoleLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedRole, setSelectedRole] = useState("");
  const [selectedCodes, setSelectedCodes] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [permissionData, roleData] = await Promise.all([
        apiRequest("/authorization/permissions/", {
          method: "GET",
          authenticated: true,
        }),
        apiRequest("/authorization/roles/", {
          method: "GET",
          authenticated: true,
        }),
      ]);

      setPermissions(extractResults(permissionData));
      setRoles(extractResults(roleData));

      setSelectedRole((current) => {
        const exists = extractResults(roleData).some(
          (role) => String(role.id) === String(current)
        );

        return exists ? current : "";
      });

      if (
        selectedRole &&
        !extractResults(roleData).some(
          (role) => String(role.id) === String(selectedRole)
        )
      ) {
        setSelectedCodes([]);
      }
    } catch (err) {
      setError(errText(err));
    } finally {
      setLoading(false);
    }
  }, [selectedRole]);

  useEffect(() => {
    load();
  }, []);

  const modules = useMemo(
    () => [
      ...new Set(
        permissions.map((permission) => permission.module).filter(Boolean)
      ),
    ],
    [permissions]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return permissions.filter((permission) => {
      const matchesModule =
        moduleFilter === "All" || permission.module === moduleFilter;

      const searchableText = [
        permission.name,
        permission.code,
        permission.description,
        permission.module,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesModule && searchableText.includes(term);
    });
  }, [permissions, moduleFilter, search]);

  const selected = roles.find(
    (role) => String(role.id) === String(selectedRole)
  );

  const openRole = async (role) => {
    try {
      setRoleLoading(true);
      setError("");
      setSelectedRole(String(role.id));
      setSelectedCodes([]);

      const data = await apiRequest(
        `/authorization/roles/${role.id}/`,
        {
          method: "GET",
          authenticated: true,
        }
      );

      setSelectedCodes(
        (data.permissions || [])
          .map((permission) => permission.code)
          .filter(Boolean)
      );

      setRoles((old) =>
        old.map((item) =>
          String(item.id) === String(role.id)
            ? { ...item, ...data }
            : item
        )
      );
    } catch (err) {
      setError(errText(err));
      setSelectedRole("");
      setSelectedCodes([]);
    } finally {
      setRoleLoading(false);
    }
  };

  const toggle = (code) => {
    setSelectedCodes((old) =>
      old.includes(code)
        ? old.filter((item) => item !== code)
        : [...old, code]
    );
  };

  const save = async () => {
    if (!selectedRole || saving) return;

    try {
      setSaving(true);
      setError("");

      const data = await apiRequest(
        `/authorization/roles/${selectedRole}/permissions/`,
        {
          method: "POST",
          authenticated: true,
          body: {
            permission_codes: selectedCodes,
          },
        }
      );

      const updatedCodes = (data.permissions || [])
        .map((permission) => permission.code)
        .filter(Boolean);

      setSelectedCodes(updatedCodes);

      setRoles((old) =>
        old.map((role) =>
          String(role.id) === String(selectedRole)
            ? { ...role, ...data }
            : role
        )
      );
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  };

  const create = async (e) => {
    e.preventDefault();

    if (saving) return;

    const payload = {
      name: form.name.trim(),
      code: form.code.trim().toLowerCase(),
      description: form.description.trim(),
      is_active: form.is_active,
    };

    if (!payload.name || !payload.code) {
      setFormError("Role name and unique code are required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      setError("");

      const data = await apiRequest("/authorization/roles/", {
        method: "POST",
        authenticated: true,
        body: payload,
      });

      setRoles((old) => [...old, data]);
      setShowModal(false);
      setForm(EMPTY_FORM);

      await openRole(data);
    } catch (err) {
      setFormError(errText(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (role) => {
    if (role.is_system_role || saving) return;

    const confirmed = window.confirm(
      `Delete role "${role.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError("");

      await apiRequest(`/authorization/roles/${role.id}/`, {
        method: "DELETE",
        authenticated: true,
      });

      setRoles((old) =>
        old.filter((item) => String(item.id) !== String(role.id))
      );

      if (String(selectedRole) === String(role.id)) {
        setSelectedRole("");
        setSelectedCodes([]);
      }
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  };

  const patch = async (role, body) => {
    if (saving) return;

    try {
      setSaving(true);
      setError("");

      const data = await apiRequest(
        `/authorization/roles/${role.id}/`,
        {
          method: "PATCH",
          authenticated: true,
          body,
        }
      );

      setRoles((old) =>
        old.map((item) =>
          String(item.id) === String(role.id)
            ? { ...item, ...data }
            : item
        )
      );
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Permissions
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage system roles and control access to platform modules.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={load}
            disabled={loading || saving}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setFormError("");
              setShowModal(true);
            }}
            disabled={loading || saving}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            <Plus size={17} />
            Add Role
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Backend information */}
      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-800">
          Backend-defined permissions
        </p>

        <p className="mt-1 text-xs text-blue-700">
          Permission records are read-only. You can create roles
          and synchronize permission codes assigned to each role.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Total Permissions", permissions.length, ShieldCheck],
          ["Total Roles", roles.length, LockKeyhole],
          [
            "Active Roles",
            roles.filter((role) => role.is_active).length,
            Users,
          ],
        ].map(([title, value, Icon]) => (
          <div
            key={title}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <Icon className="text-red-600" size={21} />

            <p className="mt-3 text-sm text-gray-500">
              {title}
            </p>

            <h3 className="mt-1 text-2xl font-bold text-gray-900">
              {loading ? "—" : value}
            </h3>
          </div>
        ))}
      </div>

      {/* Roles */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">Roles</h2>

        <p className="mt-1 text-xs text-gray-500">
          Select a role to manage its assigned permissions.
        </p>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-gray-400">
            <Loader2 size={18} className="animate-spin" />
            Loading roles...
          </div>
        ) : roles.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">
            No roles found.
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {roles.map((role) => (
              <div
                key={role.id}
                className={`rounded-xl border p-4 ${
                  String(selectedRole) === String(role.id)
                    ? "border-red-300 bg-red-50/50"
                    : "border-gray-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => openRole(role)}
                  disabled={roleLoading || saving}
                  className="w-full text-left disabled:opacity-60"
                >
                  <div className="flex justify-between gap-2">
                    <b className="text-sm text-gray-900">
                      {role.name}
                    </b>

                    {role.is_system_role && (
                      <span className="text-[10px] text-blue-700">
                        System
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-gray-500">
                    {role.code}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    {role.permission_count ?? "—"} permissions ·{" "}
                    {role.is_active ? "Active" : "Inactive"}
                  </p>
                </button>

                <div className="mt-3 flex gap-3 border-t border-gray-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openRole(role)}
                    disabled={roleLoading || saving}
                    className="text-xs font-semibold text-red-600 disabled:opacity-50"
                  >
                    Manage access
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      patch(role, {
                        is_active: !role.is_active,
                      })
                    }
                    disabled={saving}
                    className="ml-auto text-xs text-gray-600 disabled:opacity-50"
                  >
                    {role.is_active ? "Deactivate" : "Activate"}
                  </button>

                  {!role.is_system_role && (
                    <button
                      type="button"
                      onClick={() => remove(role)}
                      disabled={saving}
                      title="Delete role"
                      aria-label={`Delete ${role.name} role`}
                      className="text-gray-400 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Selected role permissions */}
      {selected && (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-900">
                Access for {selected.name}
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Select permission codes and save.
              </p>
            </div>

            <button
              type="button"
              disabled={saving || roleLoading}
              onClick={save}
              className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Permissions"}
            </button>
          </div>

          {roleLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-400">
              <Loader2 size={18} className="animate-spin" />
              Loading role permissions...
            </div>
          ) : (
            <>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search permissions..."
                    className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
                  />
                </div>

                <select
                  value={moduleFilter}
                  onChange={(e) => setModuleFilter(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
                >
                  <option value="All">All Modules</option>

                  {modules.map((module) => (
                    <option key={module} value={module}>
                      {module}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4 divide-y rounded-xl border border-gray-100">
                {filtered.map((permission) => (
                  <label
                    key={permission.code}
                    className="flex cursor-pointer items-start gap-3 p-4 hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCodes.includes(permission.code)}
                      onChange={() => toggle(permission.code)}
                      disabled={saving}
                      className="mt-1 accent-red-600"
                    />

                    <span className="min-w-0 flex-1">
                      <b className="block text-sm text-gray-800">
                        {permission.name}
                      </b>

                      <code className="mt-1 block text-xs text-gray-500">
                        {permission.code}
                      </code>

                      {permission.description && (
                        <span className="mt-1 block text-xs text-gray-400">
                          {permission.description}
                        </span>
                      )}
                    </span>

                    <span className="rounded-lg bg-gray-100 px-2 py-1 text-xs">
                      {permission.module || "General"}
                    </span>
                  </label>
                ))}

                {!filtered.length && (
                  <p className="p-8 text-center text-sm text-gray-400">
                    No permissions found.
                  </p>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {/* Permission catalogue */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">
          System Permission Catalogue
        </h2>

        <p className="mt-1 text-xs text-gray-500">
          Read-only list returned by the backend.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search permissions..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
            />
          </div>

          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
          >
            <option value="All">All Modules</option>

            {modules.map((module) => (
              <option key={module} value={module}>
                {module}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-3">Permission</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Module</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {filtered.map((permission) => (
                <tr key={permission.code}>
                  <td className="px-4 py-3 text-sm font-medium">
                    {permission.name}
                  </td>

                  <td className="px-4 py-3 text-xs">
                    {permission.code}
                  </td>

                  <td className="px-4 py-3 text-sm">
                    {permission.module || "—"}
                  </td>
                </tr>
              ))}

              {!filtered.length && (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-10 text-center text-sm text-gray-400"
                  >
                    {loading
                      ? "Loading permissions..."
                      : "No permissions found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create Role Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={create}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Create Role
              </h3>

              <button
                type="button"
                disabled={saving}
                onClick={closeModal}
                aria-label="Close modal"
                className="text-gray-500 hover:text-gray-900 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="role-name"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Role name
              </label>

              <input
                id="role-name"
                required
                maxLength={100}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                className={inputClass}
                placeholder="Catalog Manager"
              />
            </div>

            <div>
              <label
                htmlFor="role-code"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Unique code
              </label>

              <input
                id="role-code"
                required
                maxLength={50}
                pattern="[a-zA-Z0-9_-]+"
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value })
                }
                placeholder="catalog_manager"
                className={inputClass}
              />

              <p className="mt-1 text-xs text-gray-400">
                Use letters, numbers, underscores or hyphens.
              </p>
            </div>

            <div>
              <label
                htmlFor="role-description"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Description
              </label>

              <textarea
                id="role-description"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
                className={inputClass}
                placeholder="Describe the role responsibilities..."
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({
                    ...form,
                    is_active: e.target.checked,
                  })
                }
                className="accent-red-600"
              />
              Active
            </label>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={closeModal}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {saving && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                {saving ? "Creating..." : "Create Role"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}