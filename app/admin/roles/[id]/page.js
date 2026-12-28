
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Shield,
  Users,
  LockKeyhole,
  Search,
  Save,
  Check,
  X,
  Package,
  ShoppingCart,
  Warehouse,
  Store,
  Settings,
  UserCog,
  LayoutDashboard,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const ROLE_API = (id) => `/authorization/roles/${id}/`;
const PERMISSIONS_API = "/authorization/permissions/";
const ASSIGN_PERMISSIONS_API = (id) =>
  `/authorization/roles/${id}/permissions/`;

const moduleIcons = {
  dashboard: LayoutDashboard,
  orders: ShoppingCart,
  catalog: Package,
  products: Package,
  inventory: Warehouse,
  store: Store,
  tenants: Store,
  authorization: LockKeyhole,
  staff: Users,
  users: UserCog,
  settings: Settings,
};

const getErrorMessage = (error) => {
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

  return error?.message || "Something went wrong. Please try again.";
};

const titleCase = (value = "") =>
  value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function RoleDetailsPage() {
  const params = useParams();
  const roleId = String(params?.id || "");

  const [role, setRole] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [selectedPermissions, setSelectedPermissions] = useState([]);

  const [search, setSearch] = useState("");
  const [activeModule, setActiveModule] = useState("All");
  const [isEditing, setIsEditing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRoleDetails = useCallback(async () => {
    if (!roleId) return;

    try {
      setLoading(true);
      setError("");

      const [roleResponse, permissionResponse] = await Promise.all([
        apiRequest(ROLE_API(roleId)),
        apiRequest(PERMISSIONS_API),
      ]);

      const permissionRecords = Array.isArray(permissionResponse)
        ? permissionResponse
        : Array.isArray(permissionResponse?.results)
          ? permissionResponse.results
          : [];

      setRole(roleResponse);
      setPermissions(permissionRecords);

      const assignedCodes = Array.isArray(roleResponse?.permissions)
        ? roleResponse.permissions
            .map((permission) =>
              typeof permission === "string"
                ? permission
                : permission?.code
            )
            .filter(Boolean)
        : [];

      setSelectedPermissions(assignedCodes);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [roleId]);

  useEffect(() => {
    loadRoleDetails();
  }, [loadRoleDetails]);

  const activePermissions = useMemo(
    () => permissions.filter((permission) => permission.is_active !== false),
    [permissions]
  );

  const moduleNames = useMemo(() => {
    return [
      ...new Set(
        activePermissions
          .map((permission) => permission.module)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [activePermissions]);

  const filteredGroups = useMemo(() => {
    const grouped = {};

    activePermissions.forEach((permission) => {
      const module = permission.module || "other";

      if (!grouped[module]) {
        grouped[module] = [];
      }

      grouped[module].push(permission);
    });

    return Object.entries(grouped)
      .filter(([module]) => {
        return (
          activeModule === "All" ||
          module === activeModule
        );
      })
      .map(([module, modulePermissions]) => ({
        module,
        permissions: modulePermissions.filter((permission) => {
          const searchText =
            `${permission.name || ""} ${permission.description || ""} ${permission.code || ""} ${permission.action || ""}`
              .toLowerCase();

          return searchText.includes(search.toLowerCase());
        }),
      }))
      .filter((group) => group.permissions.length > 0);
  }, [activePermissions, activeModule, search]);

  const selectedCount = selectedPermissions.length;
  const totalCount = activePermissions.length;

  const togglePermission = (code) => {
    if (!isEditing) return;

    setSelectedPermissions((previous) =>
      previous.includes(code)
        ? previous.filter((item) => item !== code)
        : [...previous, code]
    );
  };

  const toggleModule = (group) => {
    if (!isEditing) return;

    const keys = group.permissions.map((permission) => permission.code);

    const allSelected = keys.every((key) =>
      selectedPermissions.includes(key)
    );

    setSelectedPermissions((previous) =>
      allSelected
        ? previous.filter((key) => !keys.includes(key))
        : [...new Set([...previous, ...keys])]
    );
  };

  const handleSave = async () => {
    if (!roleId || !role) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await apiRequest(
        ASSIGN_PERMISSIONS_API(roleId),
        {
          method: "POST",
          body: {
            permission_codes: selectedPermissions,
          },
        }
      );

      if (response && typeof response === "object") {
        setRole((previous) => ({
          ...previous,
          ...response,
        }));

        if (Array.isArray(response.permissions)) {
          setSelectedPermissions(
            response.permissions
              .map((permission) =>
                typeof permission === "string"
                  ? permission
                  : permission?.code
              )
              .filter(Boolean)
          );
        }
      }

      setIsEditing(false);
      setSuccess("Role permissions updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const assignedCodes = Array.isArray(role?.permissions)
      ? role.permissions
          .map((permission) =>
            typeof permission === "string"
              ? permission
              : permission?.code
          )
          .filter(Boolean)
      : [];

    setSelectedPermissions(assignedCodes);
    setIsEditing(false);
    setError("");
  };

  const startEditing = () => {
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-gray-50">
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <RefreshCw size={20} className="animate-spin" />
          Loading role details...
        </div>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <Link
          href="/admin/roles"
          className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Roles
        </Link>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle size={18} />
            Unable to load role
          </div>

          <p className="mt-2">{error || "Role not found."}</p>

          <button
            onClick={loadRoleDetails}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const roleName = role.name || "Unnamed Role";
  const isSystemRole = Boolean(role.is_system_role);
  const isActive = Boolean(role.is_active);

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <Link
          href="/admin/roles"
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Roles
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Role Details
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Review role information and configure its permissions.
            </p>
          </div>

          {!isEditing ? (
            <div className="flex gap-2">
              <button
                onClick={loadRoleDetails}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                <RefreshCw size={16} />
                Refresh
              </button>

              <button
                onClick={startEditing}
                disabled={permissions.length === 0}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Edit Permissions
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleReset}
                disabled={saving}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">Unable to complete request</p>
            <p className="mt-1">{error}</p>
          </div>

          <button onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {success}
          </div>

          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Role Information */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <Shield size={32} />
          </div>

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-gray-900">
                {roleName}
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isSystemRole
                    ? "bg-purple-50 text-purple-700"
                    : "bg-blue-50 text-blue-700"
                }`}
              >
                {isSystemRole ? "System Role" : "Custom Role"}
              </span>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              {role.description || "No description provided."}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Role code: {role.code}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
              isActive
                ? "bg-green-50 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {isActive ? "Active" : "Inactive"}
          </span>
        </div>
      </section>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Assigned Users</p>
            <Users size={21} className="text-blue-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-gray-900">
            —
          </p>

          <p className="mt-1 text-xs text-gray-400">
            User assignment count not provided
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Assigned Permissions</p>
            <LockKeyhole size={21} className="text-red-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-gray-900">
            {selectedCount}
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Out of {totalCount} active permissions
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Permission Coverage</p>
            <Check size={21} className="text-green-600" />
          </div>

          <p className="mt-3 text-2xl font-bold text-gray-900">
            {totalCount
              ? Math.round((selectedCount / totalCount) * 100)
              : 0}
            %
          </p>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-red-500 transition-all"
              style={{
                width: `${
                  totalCount
                    ? (selectedCount / totalCount) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Permission Assignment */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-gray-900">
              Permission Assignment
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Select the permissions this role should have.
            </p>
          </div>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search permissions..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400 sm:w-64"
            />
          </div>
        </div>

        {/* Module Filters */}
        <div className="flex gap-2 overflow-x-auto border-b border-gray-100 p-4">
          <button
            onClick={() => setActiveModule("All")}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold ${
              activeModule === "All"
                ? "bg-red-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All Modules
          </button>

          {moduleNames.map((module) => (
            <button
              key={module}
              onClick={() => setActiveModule(module)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold ${
                activeModule === module
                  ? "bg-red-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {titleCase(module)}
            </button>
          ))}
        </div>

        {/* Permission Groups */}
        <div className="space-y-5 p-5">
          {filteredGroups.map((group) => {
            const Icon =
              moduleIcons[group.module.toLowerCase()] || Settings;

            const keys = group.permissions.map(
              (permission) => permission.code
            );

            const allSelected = keys.every((key) =>
              selectedPermissions.includes(key)
            );

            return (
              <div
                key={group.module}
                className="overflow-hidden rounded-xl border border-gray-100"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-white p-2 text-red-600">
                      <Icon size={18} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-gray-800">
                        {titleCase(group.module)}
                      </h3>

                      <p className="text-xs text-gray-500">
                        {group.permissions.length} permissions
                      </p>
                    </div>
                  </div>

                  <button
                    disabled={!isEditing}
                    onClick={() => toggleModule(group)}
                    className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {allSelected ? "Deselect All" : "Select All"}
                  </button>
                </div>

                <div className="divide-y divide-gray-100">
                  {group.permissions.map((permission) => {
                    const checked = selectedPermissions.includes(
                      permission.code
                    );

                    return (
                      <label
                        key={permission.id || permission.code}
                        className={`flex items-start gap-3 p-4 transition ${
                          isEditing
                            ? "cursor-pointer hover:bg-red-50/40"
                            : "cursor-default"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!isEditing}
                          onChange={() =>
                            togglePermission(permission.code)
                          }
                          className="mt-1 h-4 w-4 accent-red-600"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-800">
                            {permission.name}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {permission.description ||
                              "No description provided."}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            <code className="inline-block rounded bg-gray-100 px-2 py-1 text-[11px] text-gray-600">
                              {permission.code}
                            </code>

                            <span className="inline-block rounded bg-blue-50 px-2 py-1 text-[11px] text-blue-700">
                              {titleCase(permission.action || "")}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            checked
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {checked ? "Assigned" : "Not Assigned"}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredGroups.length === 0 && (
            <div className="py-12 text-center">
              <LockKeyhole
                size={32}
                className="mx-auto text-gray-300"
              />

              <p className="mt-3 text-sm font-semibold text-gray-700">
                No permissions found
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Try a different search or module.
              </p>
            </div>
          )}

          {permissions.length === 0 && (
            <div className="py-10 text-center text-sm text-gray-500">
              No permissions are available from the backend.
            </div>
          )}
        </div>

        {/* Footer */}
        {isEditing && (
          <div className="flex flex-col justify-between gap-3 border-t border-gray-100 bg-gray-50 p-5 sm:flex-row sm:items-center">
            <p className="text-xs text-gray-500">
              {selectedCount} of {totalCount} permissions selected
            </p>

            <div className="flex gap-2">
              <button
                onClick={handleReset}
                disabled={saving}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}

                {saving ? "Saving..." : "Save Permissions"}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* System Role Notice */}
      {isSystemRole && (
        <div className="flex items-start gap-3 rounded-xl border border-purple-200 bg-purple-50 p-4">
          <LockKeyhole
            size={19}
            className="mt-0.5 shrink-0 text-purple-600"
          />

          <div>
            <p className="text-sm font-semibold text-purple-800">
              System Role
            </p>

            <p className="mt-1 text-xs text-purple-700">
              This is a system-defined role. Its identity is protected.
              Permission assignment is handled through the authorization API.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
