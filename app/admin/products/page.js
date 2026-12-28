"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Package,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Eye,
  Check,
  X,
  Filter,
  RefreshCw,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const pretty = (value) =>
  String(value || "—")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const styles = {
  APPROVED: "bg-green-50 text-green-700",
  ACTIVE: "bg-green-50 text-green-700",
  PENDING: "bg-orange-50 text-orange-700",
  PENDING_REVIEW: "bg-orange-50 text-orange-700",
  REJECTED: "bg-red-50 text-red-600",
  SUSPENDED: "bg-red-50 text-red-600",
};

const err = (e) => e?.message || "Something went wrong.";

export default function ProductsPage() {
  const [offers, setOffers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [detail, setDetail] = useState(null);

  // Fetch vendor offers
  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/admin/offers/");

      setOffers(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(err(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Search and filtering
  const filtered = useMemo(
    () =>
      offers.filter(
        (offer) =>
          (status === "All" ||
            String(offer.status || "").toUpperCase() === status) &&
          `${offer.offer_id || ""} ${offer.product_id || ""} ${
            offer.vendor_id || ""
          } ${offer.seller_sku || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [offers, status, search]
  );

  // Statistics
  const pending = offers.filter((offer) =>
    ["PENDING", "PENDING_REVIEW", "SUBMITTED"].includes(
      String(offer.status || "").toUpperCase()
    )
  ).length;

  const approved = offers.filter((offer) =>
    ["APPROVED", "ACTIVE"].includes(
      String(offer.status || "").toUpperCase()
    )
  ).length;

  const suspended = offers.filter(
    (offer) => offer.admin_suspended
  ).length;

  // Approve offer
  const approve = async (offer) => {
    if (
      !confirm(
        "Approve this vendor offer? Approval does not automatically publish it."
      )
    ) {
      return;
    }

    setBusy(offer.offer_id);
    setError("");

    try {
      await apiRequest(
        `/admin/offers/${offer.offer_id}/approve/`,
        {
          method: "POST",
          body: {},
        }
      );

      await load();
    } catch (e) {
      setError(err(e));
    } finally {
      setBusy("");
    }
  };

  // Reject offer
  const reject = async (e) => {
    e.preventDefault();

    if (!rejectTarget || !reason.trim()) {
      return;
    }

    setBusy(rejectTarget.offer_id);
    setError("");

    try {
      await apiRequest(
        `/admin/offers/${rejectTarget.offer_id}/reject/`,
        {
          method: "POST",
          body: {
            rejection_reason: reason.trim(),
          },
        }
      );

      setRejectTarget(null);
      setReason("");

      await load();
    } catch (e) {
      setError(err(e));
    } finally {
      setBusy("");
    }
  };

  // View offer details
  const view = async (offer) => {
    setBusy(offer.offer_id);

    try {
      const data = await apiRequest(
        `/admin/offers/${offer.offer_id}/`
      );

      setDetail(data);
    } catch (e) {
      setError(err(e));
    } finally {
      setBusy("");
    }
  };

  const tabs = [
    ["All", offers.length],
    ["PENDING", pending],
    ["APPROVED", approved],
    [
      "REJECTED",
      offers.filter(
        (offer) =>
          String(offer.status || "").toUpperCase() === "REJECTED"
      ).length,
    ],
    ["SUSPENDED", suspended],
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Products Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review and monitor vendor offers across the marketplace.
          </p>
        </div>

        <button
          onClick={load}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-800">
          Vendor offer moderation
        </p>

        <p className="mt-1 text-xs text-blue-700">
          This page uses the Admin Offers API. Product master records
          and vendor offers are separate. Approving an offer does not
          automatically publish it.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          [
            "Total Offers",
            offers.length,
            Package,
            "bg-red-50 text-red-600",
          ],
          [
            "Pending Review",
            pending,
            Clock,
            "bg-orange-50 text-orange-600",
          ],
          [
            "Approved",
            approved,
            CheckCircle2,
            "bg-green-50 text-green-600",
          ],
          [
            "Admin Suspended",
            suspended,
            ShieldAlert,
            "bg-red-50 text-red-600",
          ],
        ].map(([title, value, Icon, color]) => (
          <div
            key={title}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">{title}</p>

              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
              >
                <Icon size={20} />
              </div>
            </div>

            <h2 className="mt-4 text-3xl font-bold">
              {loading ? "—" : value}
            </h2>
          </div>
        ))}
      </div>

      {/* Offers Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h2 className="text-lg font-semibold">
            Vendor Offers
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Review submissions and manage offer moderation status.
          </p>

          {/* Search and Filter */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex w-full items-center gap-2 rounded-lg border px-3 py-2.5 sm:max-w-sm">
              <Search size={18} className="text-gray-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search offer, product, vendor or SKU..."
                className="w-full text-sm outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-lg border px-3 py-2.5">
              <Filter size={16} />

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-transparent text-sm outline-none"
              >
                <option value="All">All statuses</option>

                {[
                  "PENDING",
                  "APPROVED",
                  "REJECTED",
                  "SUSPENDED",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-7 flex gap-6 overflow-x-auto border-b">
            {tabs.map(([tab, count]) => (
              <button
                key={tab}
                onClick={() => setStatus(tab)}
                className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium ${
                  status === tab
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-gray-500"
                }`}
              >
                {tab === "All" ? "All Offers" : pretty(tab)}

                <span className="ml-1 text-xs text-gray-400">
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs text-gray-500">
                {[
                  "Offer ID",
                  "Product ID",
                  "Vendor ID",
                  "Seller SKU",
                  "Status",
                  "Seller Disabled",
                  "Admin Suspended",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-6 py-4 font-medium"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    Loading offers...
                  </td>
                </tr>
              ) : (
                filtered.map((offer) => (
                  <tr
                    key={offer.offer_id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 text-xs font-semibold">
                      {offer.offer_id}
                    </td>

                    <td className="px-6 py-4 text-xs">
                      {offer.product_id}
                    </td>

                    <td className="px-6 py-4 text-xs">
                      {offer.vendor_id}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {offer.seller_sku || "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs ${
                          styles[
                            String(offer.status || "").toUpperCase()
                          ] || "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {pretty(offer.status)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {offer.seller_disabled ? "Yes" : "No"}
                    </td>

                    <td className="px-6 py-4 text-sm">
                      {offer.admin_suspended ? "Yes" : "No"}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => view(offer)}
                          title="View offer"
                          className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Eye size={17} />
                        </button>

                        {[
                          "PENDING",
                          "PENDING_REVIEW",
                          "SUBMITTED",
                        ].includes(
                          String(offer.status || "").toUpperCase()
                        ) && (
                          <>
                            <button
                              disabled={busy === offer.offer_id}
                              onClick={() => approve(offer)}
                              title="Approve"
                              className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                            >
                              <Check size={17} />
                            </button>

                            <button
                              disabled={busy === offer.offer_id}
                              onClick={() => {
                                setRejectTarget(offer);
                                setReason("");
                              }}
                              title="Reject"
                              className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                            >
                              <X size={17} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-sm text-gray-400"
                  >
                    No vendor offers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-6 py-4">
          <p className="text-xs text-gray-400">
            Showing {filtered.length} of {offers.length} offers
          </p>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={reject}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                Reject Vendor Offer
              </h3>

              <button
                type="button"
                onClick={() => setRejectTarget(null)}
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-xs text-gray-500">
              {rejectTarget.offer_id}
            </p>

            <label className="block text-sm font-medium">
              Rejection reason (required)
            </label>

            <textarea
              required
              maxLength={255}
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border p-3 text-sm"
              placeholder="Explain why this offer is being rejected..."
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-xl border px-4 py-2 text-sm"
              >
                Cancel
              </button>

              <button
                disabled={busy === rejectTarget.offer_id}
                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Offer Details Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                Offer Details
              </h3>

              <button onClick={() => setDetail(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {Object.entries(detail).map(([key, value]) => (
                <div
                  key={key}
                  className="rounded-xl bg-gray-50 p-3"
                >
                  <p className="text-xs text-gray-500">
                    {pretty(key)}
                  </p>

                  <p className="mt-1 break-words text-sm font-medium">
                    {typeof value === "object"
                      ? JSON.stringify(value)
                      : String(value ?? "—")}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setDetail(null)}
              className="mt-5 w-full rounded-xl bg-gray-100 py-2.5 text-sm font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}