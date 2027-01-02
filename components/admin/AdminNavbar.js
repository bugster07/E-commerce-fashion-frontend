
"use client";

import { WorkspaceSwitcher } from "../shared/Access";

import { Search, Bell, ChevronDown } from "lucide-react";

export default function AdminNavbar() {
  return (
    <header className="h-20 bg-white border-b border-gray-200 px-8 flex items-center justify-between">
      <WorkspaceSwitcher />
      {/* Page Title */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          Admin Dashboard
        </h2>
        <p className="text-xs text-gray-400">
          Manage your marketplace
        </p>
      </div>

      {/* Navbar Actions */}
      <div className="flex items-center gap-5">

        {/* Search */}
        <div className="hidden md:flex items-center bg-gray-50 rounded-lg px-3 py-2 w-64 border border-gray-100 focus-within:border-red-200">
          <Search size={17} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search anything..."
            className="bg-transparent outline-none text-sm px-2 w-full text-gray-700 placeholder:text-gray-400"
          />
        </div>

        {/* Notifications */}
        <button className="relative text-gray-500 hover:text-red-600 transition">
          <Bell size={21} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* Admin Profile */}
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-9 h-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-semibold">
            A
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-700">
              Admin
            </p>
            <p className="text-xs text-gray-400">
              Super Admin
            </p>
          </div>

          <ChevronDown
            size={16}
            className="text-gray-400"
          />
        </div>

      </div>
    </header>
  );
}
