
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  IndianRupee,
  ShoppingBag,
  Eye,
  Mail,
  Phone,
} from "lucide-react";

const initialCustomers = [
  { id: 1, name: "Aarav Sharma", email: "aarav@example.com", phone: "+91 9876543210", orders: 12, spent: 18499, status: "Active", joined: "12 Dec 2026" },
  { id: 2, name: "Priya Verma", email: "priya@example.com", phone: "+91 9876543211", orders: 8, spent: 12499, status: "Active", joined: "10 Dec 2026" },
  { id: 3, name: "Rahul Gupta", email: "rahul@example.com", phone: "+91 9876543212", orders: 3, spent: 4599, status: "Active", joined: "08 Dec 2026" },
  { id: 4, name: "Ananya Singh", email: "ananya@example.com", phone: "+91 9876543213", orders: 0, spent: 0, status: "Inactive", joined: "05 Dec 2026" },
  { id: 5, name: "Rohan Mehta", email: "rohan@example.com", phone: "+91 9876543214", orders: 6, spent: 8999, status: "Active", joined: "01 Dec 2026" },
  { id: 6, name: "Sneha Patel", email: "sneha@example.com", phone: "+91 9876543215", orders: 2, spent: 2799, status: "Inactive", joined: "28 Nov 2026" },
];

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-gray-900">{value}</h3>
    </div>
  );
}

export default function CustomersPage() {
  const [customers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const matchesSearch =
        customer.name.toLowerCase().includes(search.toLowerCase()) ||
        customer.email.toLowerCase().includes(search.toLowerCase()) ||
        customer.phone.includes(search);

      const matchesStatus = status === "All" || customer.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, status]);

  const totalSpent = customers.reduce((sum, c) => sum + c.spent, 0);
  const activeCount = customers.filter((c) => c.status === "Active").length;

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage customers who purchase from your store.
        </p>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Demo data: Customer records will be connected to the backend API later.
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Customers" value={customers.length} icon={Users} color="bg-red-50 text-red-600" />
        <StatCard title="Active Customers" value={activeCount} icon={UserCheck} color="bg-green-50 text-green-600" />
        <StatCard title="Total Orders" value={customers.reduce((sum, c) => sum + c.orders, 0)} icon={ShoppingBag} color="bg-blue-50 text-blue-600" />
        <StatCard title="Customer Spending" value={`₹${totalSpent.toLocaleString("en-IN")}`} icon={IndianRupee} color="bg-amber-50 text-amber-600" />
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-900">All Customers</h2>
          <p className="mt-1 text-sm text-gray-500">Customer directory and purchase history.</p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or phone..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-400 sm:w-44"
            >
              <option value="All">All Customers</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">Orders</th>
                <th className="px-5 py-4">Total Spent</th>
                <th className="px-5 py-4">Joined</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 font-semibold text-red-600">
                        {customer.name.charAt(0)}
                      </div>
                      <span className="text-sm font-semibold text-gray-800">{customer.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="flex items-center gap-2 text-sm text-gray-600"><Mail size={14} />{customer.email}</p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-gray-400"><Phone size={13} />{customer.phone}</p>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{customer.orders}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-gray-800">₹{customer.spent.toLocaleString("en-IN")}</td>
                  <td className="px-5 py-4 text-sm text-gray-500">{customer.joined}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${customer.status === "Active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelectedCustomer(customer)} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600">
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
              {filteredCustomers.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-gray-500">No customers found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
          Showing {filteredCustomers.length} of {customers.length} customers
        </div>
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Customer Details</h2>
              <button onClick={() => setSelectedCustomer(null)} className="text-xl text-gray-400 hover:text-gray-700">×</button>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-lg font-bold text-red-600">
                {selectedCustomer.name.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{selectedCustomer.name}</p>
                <p className="text-sm text-gray-500">{selectedCustomer.status}</p>
              </div>
            </div>
            <div className="mt-5 space-y-3 text-sm text-gray-600">
              <p>Email: {selectedCustomer.email}</p>
              <p>Phone: {selectedCustomer.phone}</p>
              <p>Total Orders: {selectedCustomer.orders}</p>
              <p>Total Spent: ₹{selectedCustomer.spent.toLocaleString("en-IN")}</p>
              <p>Joined: {selectedCustomer.joined}</p>
            </div>
            <button onClick={() => setSelectedCustomer(null)} className="mt-6 w-full rounded-lg bg-red-500 py-2.5 text-sm font-semibold text-white hover:bg-red-600">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
