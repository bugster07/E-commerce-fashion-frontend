
"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminNavbar from "../../components/admin/AdminNavbar";

export default function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="min-w-0 flex-1">
        {/* Mobile Hamburger */}
        <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close sidebar" : "Open sidebar"}
            className="rounded-lg p-2 text-gray-600 transition hover:bg-red-50 hover:text-red-600"
          >
            {mobileOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <span className="text-lg font-bold text-red-600">
            Styla.
          </span>
        </div>

        <AdminNavbar />

        <main className="min-h-[calc(100vh-64px)] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
