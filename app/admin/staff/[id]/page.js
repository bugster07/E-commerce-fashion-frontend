
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Shield,
  CalendarDays,
  Pencil,
  Save,
  X,
  Loader2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400 disabled:bg-gray-50 disabled:text-gray-500";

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

function getErrorMessage(error) {
  if (typeof error === "string") return error;
  if (error?.message) return error.message;
  return "Something went wrong. Please try again.";
}

export default function StaffDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id || "");

  const [staff, setStaff] = useState(null);
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    role_codes: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const fetchDetails = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError("");

      const [staffResponse, rolesResponse] = await Promise.all([
        apiRequest(`/accounts/staff/${id}/`),
        apiRequest("/authorization/roles/"),
      ]);

      setStaff(staffResponse);

      const roleList = Array.isArray(rolesResponse)
        ? rolesResponse
        : rolesResponse?.results || [];

      setRoles(roleList);

      setForm({
        first_name: staffResponse.first_name || "",
        last_name: staffResponse.last_name || "",
        email: staffResponse.email || "",
        phone: staffResponse.phone || "",
        role_codes: (staffResponse.roles || []).map((role) => role.code),
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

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

  const cancelEditing = () => {
    if (!staff) return;

    setForm({
      first_name: staff.first_name || "",
      last_name: staff.last_name || "",
      email: staff.email || "",
      phone: staff.phone || "",
      role_codes: (staff.roles || []).map((role) => role.code),
    });

    setEditing(false);
    setError("");
  };

  const saveChanges = async (event) => {
    event.preventDefault();
    setError("");

    if (form.role_codes.length === 0) {
      setError("Please assign at least one role.");
      return;
    }

    try {
      setSaving(true);

      await apiRequest(`/accounts/staff/${id}/`, {
        method: "PATCH",
        body: {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          phone: form.phone.trim(),
          role_codes: form.role_codes,
        },
      });

      setEditing(false);
      await fetchDetails();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const fullName =
    [staff?.first_name, staff?.last_name].filter(Boolean).join(" ") ||
    "Staff Member";

  const initials = fullName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isActive = staff?.is_active !== false;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-red-600" size={30} />
          <p className="mt-3 text-sm text-gray-500">
            Loading staff details...
          </p>
        </div>
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <Link
          href="/admin/staff"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Staff
        </Link>

        <div className="mt-6 rounded-2xl border border-red-100 bg-white p-10 text-center">
          <h2 className="text-lg font-bold text-gray-900">
            Staff member not found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {error || "Unable to load this staff account."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <Link
          href="/admin/staff"
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={16} />
          Back to Staff
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Staff Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View and manage staff account information.
            </p>
          </div>

          {!editing ? (
            <button
              onClick={() => {
                setError("");
                setEditing(true);
              }}
              disabled={!isActive}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Pencil size={16} />
              Edit Staff
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={cancelEditing}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                form="staff-form"
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Profile Card */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-2xl font-bold text-red-600">
            {initials}
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">
              {fullName}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {staff.email}
            </p>

            <span
              className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                isActive
                  ? "bg-green-50 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      </section>

      <form
        id="staff-form"
        onSubmit={saveChanges}
        className="space-y-6"
      >
        {/* Personal Information */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <User size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Personal Information
              </h2>
              <p className="text-xs text-gray-500">
                Staff member contact details.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Field label="First Name">
              <input
                required
                maxLength={100}
                disabled={!editing}
                value={form.first_name}
                onChange={(e) =>
                  updateField("first_name", e.target.value)
                }
                className={inputClass}
              />
            </Field>

            <Field label="Last Name">
              <input
                maxLength={100}
                disabled={!editing}
                value={form.last_name}
                onChange={(e) =>
                  updateField("last_name", e.target.value)
                }
                className={inputClass}
              />
            </Field>

            <Field label="Email Address">
              <input
                disabled
                type="email"
                value={form.email}
                className={inputClass}
              />
            </Field>

            <Field label="Phone Number">
              <input
                disabled={!editing}
                maxLength={16}
                value={form.phone}
                onChange={(e) =>
                  updateField("phone", e.target.value)
                }
                className={inputClass}
              />
            </Field>
          </div>
        </section>

        {/* Role Management */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Shield size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Role Management
              </h2>
              <p className="text-xs text-gray-500">
                Manage dynamic roles assigned to this staff member.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {roles.length > 0 ? (
              roles
                .filter((role) => role.is_active !== false)
                .map((role) => (
                  <label
                    key={role.id}
                    className={`flex items-start gap-3 rounded-xl border p-4 ${
                      editing
                        ? "cursor-pointer hover:bg-gray-50"
                        : "cursor-default"
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!editing}
                      checked={form.role_codes.includes(role.code)}
                      onChange={() => toggleRole(role.code)}
                      className="mt-1 accent-red-600"
                    />

                    <span>
                      <span className="block text-sm font-semibold text-gray-800">
                        {role.name}
                      </span>

                      {role.description && (
                        <span className="mt-1 block text-xs text-gray-500">
                          {role.description}
                        </span>
                      )}
                    </span>
                  </label>
                ))
            ) : (
              <p className="text-sm text-gray-500">
                No roles available.
              </p>
            )}
          </div>
        </section>

        {/* Account Information */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <CalendarDays size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Account Information
              </h2>
              <p className="text-xs text-gray-500">
                Staff account metadata.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Info
              icon={Shield}
              label="Assigned Roles"
              value={
                (staff.roles || [])
                  .map((role) => role.name || role.code)
                  .join(", ") || "No roles assigned"
              }
            />

            <Info
              icon={Mail}
              label="Account Email"
              value={staff.email}
            />

            <Info
              icon={Phone}
              label="Phone Number"
              value={staff.phone || "—"}
            />

            <Info
              icon={CalendarDays}
              label="Joined Date"
              value={formatDate(staff.created_at)}
            />
          </div>
        </section>
      </form>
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

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
      <Icon size={19} className="shrink-0 text-gray-400" />
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-gray-800">
          {value}
        </p>
      </div>
    </div>
  );
}
