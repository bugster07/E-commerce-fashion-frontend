
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Truck,
  Package,
  MapPin,
  MapPinned,
  RefreshCw,
  Search,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Settings2,
  Clock3,
  IndianRupee,
  Globe,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const SHIPPING_APIS = {
  methods: "/shipping/methods/?page_size=100",
  rates: "/shipping/rates/?page_size=100",
  zones: "/shipping/zones/?page_size=100",
  rules: "/shipping/zone-rules/?page_size=100",
};

const MODULES = [
  {
    key: "methods",
    title: "Shipping Methods",
    description: "Manage delivery options, carriers and COD availability.",
    endpoint: "/admin/shipping/methods",
    icon: Truck,
    color: "blue",
  },
  {
    key: "rates",
    title: "Shipping Rates",
    description: "Configure delivery charges, COD fees and free shipping.",
    endpoint: "/admin/shipping/rates",
    icon: IndianRupee,
    color: "green",
  },
  {
    key: "zones",
    title: "Shipping Zones",
    description: "Manage geographical delivery regions.",
    endpoint: "/admin/shipping/zones",
    icon: MapPin,
    color: "purple",
  },
  {
    key: "rules",
    title: "Zone Rules",
    description: "Configure PIN code, city and state serviceability rules.",
    endpoint: "/admin/shipping/zone-rules",
    icon: MapPinned,
    color: "orange",
  },
];

const colorStyles = {
  blue: {
    icon: "bg-blue-50 text-blue-600",
    border: "hover:border-blue-200",
    link: "text-blue-600",
  },
  green: {
    icon: "bg-green-50 text-green-600",
    border: "hover:border-green-200",
    link: "text-green-600",
  },
  purple: {
    icon: "bg-purple-50 text-purple-600",
    border: "hover:border-purple-200",
    link: "text-purple-600",
  },
  orange: {
    icon: "bg-orange-50 text-orange-600",
    border: "hover:border-orange-200",
    link: "text-orange-600",
  },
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
        : "Please check the backend response.";
    }
  }

  return error?.message || "Unable to load shipping information.";
}

function normalizeList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.items)) return response.items;

  return [];
}

function getCount(response, list) {
  if (typeof response?.count === "number") {
    return response.count;
  }

  return list.length;
}

function StatusBadge({ active }) {
  return active ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
      <CheckCircle2 size={13} />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
      <XCircle size={13} />
      Inactive
    </span>
  );
}

function SummaryCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
          <p className="mt-1 text-xs text-gray-400">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function ModuleCard({ module, data, error }) {
  const Icon = module.icon;
  const styles = colorStyles[module.color];

  return (
    <div
      className={`rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md ${styles.border}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`rounded-xl p-3 ${styles.icon}`}>
          <Icon size={23} />
        </div>

        <Link
          href={module.endpoint}
          className={`inline-flex items-center gap-1 text-sm font-semibold ${styles.link}`}
        >
          Manage
          <ArrowRight size={16} />
        </Link>
      </div>

      <h3 className="mt-5 text-lg font-bold text-gray-900">
        {module.title}
      </h3>

      <p className="mt-1 min-h-10 text-sm leading-5 text-gray-500">
        {module.description}
      </p>

      {error ? (
        <div className="mt-5 rounded-lg bg-red-50 p-3 text-xs text-red-700">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle size={15} />
            Unable to load this module
          </div>
          <p className="mt-1 break-words">{error}</p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-gray-100 pt-4">
          <div>
            <p className="text-xs text-gray-400">Total</p>
            <p className="mt-1 text-lg font-bold text-gray-900">
              {data.total}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-400">Active</p>
            <p className="mt-1 text-lg font-bold text-green-600">
              {data.active}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-400">Inactive</p>
            <p className="mt-1 text-lg font-bold text-gray-500">
              {data.inactive}
            </p>
          </div>
        </div>
      )}

      <Link
        href={module.endpoint}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
      >
        Open {module.title}
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}

function RecentTable({ title, rows, type, loading }) {
  const getName = (item) => {
    if (type === "methods") {
      return item.name || item.code || "Unnamed method";
    }

    if (type === "zones") {
      return item.name || item.code || "Unnamed zone";
    }

    if (type === "rates") {
      return item.rate_type || "Shipping rate";
    }

    return (
      item.postal_code ||
      item.city ||
      item.state ||
      item.match_type ||
      "Zone rule"
    );
  };

  const getSubtitle = (item) => {
    if (type === "methods") {
      return item.carrier_name || item.code || "Delivery method";
    }

    if (type === "zones") {
      return item.code || item.description || "Delivery region";
    }

    if (type === "rates") {
      return `${item.currency || "INR"} ${item.base_charge ?? "—"}`;
    }

    return [
      item.city,
      item.state,
      item.postal_code,
    ]
      .filter(Boolean)
      .join(", ") || item.country || "Geographic rule";
  };

  const isActive = (item) => Boolean(item.is_active);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 p-5">
        <div>
          <h3 className="font-bold text-gray-900">{title}</h3>
          <p className="mt-1 text-xs text-gray-400">
            Latest records returned by the backend
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 p-8 text-sm text-gray-500">
          <RefreshCw size={16} className="animate-spin" />
          Loading records...
        </div>
      ) : rows.length === 0 ? (
        <div className="p-8 text-center">
          <Package size={28} className="mx-auto text-gray-300" />
          <p className="mt-3 text-sm font-medium text-gray-600">
            No records found
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Name / Type</th>
                <th className="px-5 py-3 font-semibold">Details</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {rows.slice(0, 5).map((item, index) => (
                <tr key={item.id || index} className="hover:bg-gray-50">
                  <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                    {getName(item)}
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {getSubtitle(item)}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge active={isActive(item)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ShippingPage() {
  const [shippingData, setShippingData] = useState({
    methods: [],
    rates: [],
    zones: [],
    rules: [],
  });

  const [totals, setTotals] = useState({
    methods: 0,
    rates: 0,
    zones: 0,
    rules: 0,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadShippingData = useCallback(async () => {
    setLoading(true);
    setErrors({});

    const entries = Object.entries(SHIPPING_APIS);

    const results = await Promise.allSettled(
      entries.map(([, endpoint]) => apiRequest(endpoint))
    );

    const nextData = {
      methods: [],
      rates: [],
      zones: [],
      rules: [],
    };

    const nextTotals = {
      methods: 0,
      rates: 0,
      zones: 0,
      rules: 0,
    };

    const nextErrors = {};

    results.forEach((result, index) => {
      const key = entries[index][0];

      if (result.status === "fulfilled") {
        nextData[key] = normalizeList(result.value);
        nextTotals[key] = getCount(result.value, nextData[key]);
      } else {
        nextErrors[key] = getErrorMessage(result.reason);
      }
    });

    setShippingData(nextData);
    setTotals(nextTotals);
    setErrors(nextErrors);
    setLastUpdated(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    loadShippingData();
  }, [loadShippingData]);

  const summary = useMemo(() => {
    const allRecords = Object.values(shippingData).flat();

    const active = allRecords.filter(
      (item) => item.is_active === true
    ).length;

    const inactive = allRecords.filter(
      (item) => item.is_active === false
    ).length;

    return {
      total: Object.values(totals).reduce(
        (sum, value) => sum + value,
        0
      ),
      active,
      inactive,
    };
  }, [shippingData, totals]);

  const filteredModules = MODULES.filter((module) => {
    const query = search.toLowerCase();

    return (
      module.title.toLowerCase().includes(query) ||
      module.description.toLowerCase().includes(query)
    );
  });

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="min-h-screen space-y-7 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Truck size={25} className="text-red-600" />
            <h1 className="text-2xl font-bold text-gray-900">
              Shipping Management
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Manage delivery methods, shipping rates, zones and serviceability rules.
          </p>
        </div>

        <button
          type="button"
          onClick={loadShippingData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error Summary */}
      {hasErrors && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 text-red-600" />

            <div>
              <h3 className="text-sm font-semibold text-red-800">
                Some shipping information could not be loaded
              </h3>

              <p className="mt-1 text-xs text-red-700">
                Check the relevant API permissions and backend responses.
                Successfully loaded modules are still available below.
              </p>

              <ul className="mt-2 list-inside list-disc text-xs text-red-700">
                {Object.entries(errors).map(([key, message]) => (
                  <li key={key}>
                    {key}: {message}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Configurations"
          value={loading ? "—" : summary.total}
          description="Across all shipping modules"
          icon={Package}
          color="bg-red-50 text-red-600"
        />

        <SummaryCard
          title="Active Configurations"
          value={loading ? "—" : summary.active}
          description="Currently marked active"
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
        />

        <SummaryCard
          title="Inactive Configurations"
          value={loading ? "—" : summary.inactive}
          description="Currently marked inactive"
          icon={XCircle}
          color="bg-orange-50 text-orange-600"
        />

        <SummaryCard
          title="Shipping Modules"
          value="4"
          description="Methods, rates, zones and rules"
          icon={Settings2}
          color="bg-blue-50 text-blue-600"
        />
      </div>

      {/* Modules */}
      <section>
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Shipping Configuration
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select a module to view and manage its configurations.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shipping modules..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {filteredModules.map((module) => (
            <ModuleCard
              key={module.key}
              module={module}
              data={{
                total: totals[module.key],
                active: shippingData[module.key].filter(
                  (item) => item.is_active === true
                ).length,
                inactive: shippingData[module.key].filter(
                  (item) => item.is_active === false
                ).length,
              }}
              error={errors[module.key]}
            />
          ))}
        </div>

        {filteredModules.length === 0 && (
          <div className="rounded-xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500">
            No shipping module matches your search.
          </div>
        )}
      </section>

      {/* Recent Records */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-900">
            Recent Shipping Configurations
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Latest records from each shipping module.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <RecentTable
            title="Shipping Methods"
            rows={shippingData.methods}
            type="methods"
            loading={loading}
          />

          <RecentTable
            title="Shipping Rates"
            rows={shippingData.rates}
            type="rates"
            loading={loading}
          />

          <RecentTable
            title="Shipping Zones"
            rows={shippingData.zones}
            type="zones"
            loading={loading}
          />

          <RecentTable
            title="Zone Rules"
            rows={shippingData.rules}
            type="rules"
            loading={loading}
          />
        </div>
      </section>

      {/* Footer info */}
      <div className="flex flex-col justify-between gap-2 rounded-xl border border-gray-100 bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Clock3 size={15} />
          Last refreshed:{" "}
          {lastUpdated
            ? lastUpdated.toLocaleTimeString("en-IN")
            : "Not available"}
        </div>

        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Globe size={15} />
          Live shipping configuration data
        </div>
      </div>
    </div>
  );
}
