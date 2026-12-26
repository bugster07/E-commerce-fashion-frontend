
"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Store,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  CheckCircle2,
  Clock,
  XCircle,
  ShieldCheck,
  Package,
  ShoppingBag,
  Wallet,
  TrendingUp,
  FileText,
  Download,
  Eye,
  MoreHorizontal,
  ArrowUpRight,
  IndianRupee,
} from "lucide-react";

// Demo data
const vendors = {
  "1": {
    name: "Urban Threads",
    owner: "Rahul Sharma",
    email: "urbanthreads@gmail.com",
    phone: "+91 98765 43210",
    location: "Delhi, India",
    joined: "12 Jan 2026",
    status: "Approved",
    category: "Fashion & Clothing",
    website: "www.urbanthreads.com",
    description:
      "Urban Threads offers modern, comfortable and trendy clothing for everyday fashion.",
    products: 156,
    orders: 842,
    revenue: "₹4,85,000",
    commission: "₹48,500",
    payout: "₹4,36,500",
    rating: "4.8",
    documents: [
      { name: "GST Certificate", type: "PDF", status: "Verified" },
      { name: "PAN Card", type: "PDF", status: "Verified" },
      { name: "Business Registration", type: "PDF", status: "Verified" },
    ],
  },
  "2": {
    name: "Style Avenue",
    owner: "Priya Verma",
    email: "styleavenue@gmail.com",
    phone: "+91 98765 12345",
    location: "Mumbai, India",
    joined: "18 Feb 2026",
    status: "Pending",
    category: "Fashion & Clothing",
    website: "www.styleavenue.com",
    description: "A fashion store offering contemporary clothing and accessories.",
    products: 89,
    orders: 325,
    revenue: "₹2,45,000",
    commission: "₹24,500",
    payout: "₹2,20,500",
    rating: "4.5",
    documents: [
      { name: "GST Certificate", type: "PDF", status: "Pending" },
      { name: "PAN Card", type: "PDF", status: "Verified" },
      { name: "Business Registration", type: "PDF", status: "Pending" },
    ],
  },
  "3": {
    name: "Tech Zone",
    owner: "Amit Singh",
    email: "techzone@gmail.com",
    phone: "+91 98765 67890",
    location: "Bengaluru, India",
    joined: "05 Mar 2026",
    status: "Approved",
    category: "Electronics",
    website: "www.techzone.com",
    description: "Electronics and gadgets from trusted brands.",
    products: 210,
    orders: 965,
    revenue: "₹8,75,000",
    commission: "₹87,500",
    payout: "₹7,87,500",
    rating: "4.7",
    documents: [
      { name: "GST Certificate", type: "PDF", status: "Verified" },
      { name: "PAN Card", type: "PDF", status: "Verified" },
      { name: "Business Registration", type: "PDF", status: "Verified" },
    ],
  },
  "4": {
    name: "Fashion Hub",
    owner: "Neha Gupta",
    email: "fashionhub@gmail.com",
    phone: "+91 98765 11111",
    location: "Jaipur, India",
    joined: "21 Apr 2026",
    status: "Rejected",
    category: "Fashion & Clothing",
    website: "www.fashionhub.com",
    description: "A clothing and lifestyle store.",
    products: 45,
    orders: 120,
    revenue: "₹95,000",
    commission: "₹9,500",
    payout: "₹85,500",
    rating: "4.1",
    documents: [
      { name: "GST Certificate", type: "PDF", status: "Rejected" },
      { name: "PAN Card", type: "PDF", status: "Verified" },
      { name: "Business Registration", type: "PDF", status: "Pending" },
    ],
  },
  "5": {
    name: "Home Essentials",
    owner: "Karan Mehta",
    email: "homeessentials@gmail.com",
    phone: "+91 98765 22222",
    location: "Pune, India",
    joined: "10 May 2026",
    status: "Approved",
    category: "Home & Living",
    website: "www.homeessentials.com",
    description: "Home decor, furniture and everyday essentials.",
    products: 132,
    orders: 576,
    revenue: "₹3,65,000",
    commission: "₹36,500",
    payout: "₹3,28,500",
    rating: "4.6",
    documents: [
      { name: "GST Certificate", type: "PDF", status: "Verified" },
      { name: "PAN Card", type: "PDF", status: "Verified" },
      { name: "Business Registration", type: "PDF", status: "Verified" },
    ],
  },
};

const products = [
  { name: "Premium Oversized T-Shirt", category: "Clothing", price: "₹899", stock: 45, status: "Active" },
  { name: "Classic Cotton Shirt", category: "Clothing", price: "₹1,299", stock: 28, status: "Active" },
  { name: "Everyday Casual Hoodie", category: "Clothing", price: "₹1,599", stock: 12, status: "Low Stock" },
  { name: "Minimal Graphic Tee", category: "Clothing", price: "₹699", stock: 0, status: "Out of Stock" },
];

const orders = [
  { id: "#STY-1024", customer: "Aarav Sharma", date: "24 Dec 2026", amount: "₹1,899", status: "Delivered" },
  { id: "#STY-1023", customer: "Ananya Singh", date: "23 Dec 2026", amount: "₹899", status: "Processing" },
  { id: "#STY-1022", customer: "Rohan Verma", date: "22 Dec 2026", amount: "₹2,499", status: "Shipped" },
  { id: "#STY-1021", customer: "Isha Gupta", date: "21 Dec 2026", amount: "₹1,299", status: "Cancelled" },
];

function StatusBadge({ status }) {
  const styles = {
    Approved: "bg-green-50 text-green-700",
    Verified: "bg-green-50 text-green-700",
    Delivered: "bg-green-50 text-green-700",
    Active: "bg-green-50 text-green-700",
    Pending: "bg-orange-50 text-orange-700",
    Processing: "bg-orange-50 text-orange-700",
    Shipped: "bg-blue-50 text-blue-700",
    Rejected: "bg-red-50 text-red-600",
    Cancelled: "bg-red-50 text-red-600",
    "Low Stock": "bg-orange-50 text-orange-700",
    "Out of Stock": "bg-gray-100 text-gray-600",
  };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-red-50 p-2 text-red-600">
        <Icon size={17} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, subtitle }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{label}</p>
        <div className="rounded-lg bg-red-50 p-2 text-red-600">
          <Icon size={19} />
        </div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-gray-900">{value}</h3>
      <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
    </div>
  );
}

export default function VendorDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Overview");

  const vendor = vendors[String(params.id)];

  if (!vendor) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Store size={42} className="text-gray-300" />
        <h2 className="mt-4 text-xl font-bold text-gray-800">Vendor not found</h2>
        <p className="mt-2 text-sm text-gray-500">
          This vendor does not exist in the demo data.
        </p>
        <button
          onClick={() => router.push("/admin/vendors")}
          className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          Back to Vendors
        </button>
      </div>
    );
  }

  const tabs = ["Overview", "Products", "Orders", "Documents", "Payments"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            onClick={() => router.push("/admin/vendors")}
            className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600"
          >
            <ArrowLeft size={17} /> Back to Vendors
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Vendor Details</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage vendor profile, products, orders and payments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
            <span className="flex items-center gap-2">
              <MoreHorizontal size={17} /> More Actions
            </span>
          </button>
          <button className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
            Edit Vendor
          </button>
        </div>
      </div>

      {/* Vendor Profile */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Store size={30} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-gray-900">{vendor.name}</h2>
                <StatusBadge status={vendor.status} />
              </div>
              <p className="mt-1 text-sm text-gray-500">{vendor.category}</p>
              <p className="mt-2 text-xs text-gray-400">
                Vendor ID: #{params.id}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-gray-50 px-4 py-3">
            <p className="text-xs text-gray-500">Vendor Rating</p>
            <p className="mt-1 text-lg font-bold text-gray-900">
              ★ {vendor.rating} <span className="text-xs font-normal text-gray-500">/ 5.0</span>
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 border-t border-gray-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <InfoItem icon={Mail} label="Email Address" value={vendor.email} />
          <InfoItem icon={Phone} label="Phone Number" value={vendor.phone} />
          <InfoItem icon={MapPin} label="Location" value={vendor.location} />
          <InfoItem icon={CalendarDays} label="Joined On" value={vendor.joined} />
        </div>
      </div>

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={Package} label="Total Products" value={vendor.products} subtitle="Products listed by vendor" />
        <MetricCard icon={ShoppingBag} label="Total Orders" value={vendor.orders} subtitle="Orders received" />
        <MetricCard icon={IndianRupee} label="Total Revenue" value={vendor.revenue} subtitle="Gross sales generated" />
        <MetricCard icon={Wallet} label="Vendor Earnings" value={vendor.payout} subtitle="After platform commission" />
      </div>

      {/* Tabs */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex gap-6 overflow-x-auto border-b border-gray-100 px-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap border-b-2 py-4 text-sm font-semibold transition ${
                activeTab === tab
                  ? "border-red-600 text-red-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Overview */}
          {activeTab === "Overview" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <h3 className="font-bold text-gray-900">Business Information</h3>
                <p className="mt-3 text-sm leading-6 text-gray-500">{vendor.description}</p>

                <div className="mt-5 space-y-4">
                  <InfoItem icon={Store} label="Business Owner" value={vendor.owner} />
                  <InfoItem icon={MapPin} label="Business Location" value={vendor.location} />
                  <InfoItem icon={ShieldCheck} label="Business Website" value={vendor.website} />
                </div>
              </div>

              <div className="rounded-xl bg-gray-50 p-5">
                <h3 className="font-bold text-gray-900">Financial Summary</h3>
                <div className="mt-5 space-y-5">
                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-gray-500">Gross Revenue</span>
                    <span className="text-sm font-bold text-gray-900">{vendor.revenue}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-sm text-gray-500">Platform Commission</span>
                    <span className="text-sm font-bold text-red-600">{vendor.commission}</span>
                  </div>
                  <div className="flex justify-between gap-3 border-t border-gray-200 pt-4">
                    <span className="text-sm font-semibold text-gray-700">Vendor Earnings</span>
                    <span className="text-base font-bold text-green-600">{vendor.payout}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Products */}
          {activeTab === "Products" && (
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-gray-900">Vendor Products</h3>
                  <p className="mt-1 text-xs text-gray-500">Sample product inventory</p>
                </div>
                <button className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
                  View All Products
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.map((product) => (
                      <tr key={product.name}>
                        <td className="px-4 py-4 text-sm font-semibold text-gray-800">{product.name}</td>
                        <td className="px-4 py-4 text-sm text-gray-500">{product.category}</td>
                        <td className="px-4 py-4 text-sm font-semibold text-gray-800">{product.price}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{product.stock}</td>
                        <td className="px-4 py-4"><StatusBadge status={product.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Orders */}
          {activeTab === "Orders" && (
            <div>
              <h3 className="mb-5 font-bold text-gray-900">Recent Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td className="px-4 py-4 text-sm font-semibold text-gray-800">{order.id}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{order.customer}</td>
                        <td className="px-4 py-4 text-sm text-gray-500">{order.date}</td>
                        <td className="px-4 py-4 text-sm font-semibold text-gray-800">{order.amount}</td>
                        <td className="px-4 py-4"><StatusBadge status={order.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Documents */}
          {activeTab === "Documents" && (
            <div>
              <h3 className="mb-5 font-bold text-gray-900">Verification Documents</h3>
              <div className="space-y-3">
                {vendor.documents.map((doc) => (
                  <div key={doc.name} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-100 p-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-red-50 p-3 text-red-600">
                        <FileText size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{doc.name}</p>
                        <p className="mt-1 text-xs text-gray-400">{doc.type} Document</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={doc.status} />
                      <button className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:text-red-600" title="View document">
                        <Eye size={17} />
                      </button>
                      <button className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:border-red-200 hover:text-red-600" title="Download document">
                        <Download size={17} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payments */}
          {activeTab === "Payments" && (
            <div>
              <h3 className="mb-5 font-bold text-gray-900">Payment & Payout Summary</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl bg-gray-50 p-5">
                  <p className="text-sm text-gray-500">Gross Revenue</p>
                  <p className="mt-2 text-xl font-bold text-gray-900">{vendor.revenue}</p>
                </div>
                <div className="rounded-xl bg-red-50 p-5">
                  <p className="text-sm text-gray-500">Platform Commission</p>
                  <p className="mt-2 text-xl font-bold text-red-600">{vendor.commission}</p>
                </div>
                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-sm text-gray-500">Vendor Earnings</p>
                  <p className="mt-2 text-xl font-bold text-green-700">{vendor.payout}</p>
                </div>
              </div>

              <div className="mt-6 rounded-lg border border-dashed border-gray-200 p-6 text-center">
                <Wallet size={30} className="mx-auto text-gray-300" />
                <p className="mt-3 text-sm font-semibold text-gray-700">Payout history will appear here</p>
                <p className="mt-1 text-xs text-gray-400">
                  Connect the payout API to display actual transactions.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
