
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  Store,
  Menu,
} from "lucide-react";

export default function SellerNavbar({ onMenuClick }) {
  const router = useRouter();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [seller, setSeller] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  // Load logged-in seller information.
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("styla_user");

      if (storedUser) {
        setSeller(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Unable to load seller information:", error);
    }
  }, []);

  // Close dropdowns when clicking outside or pressing Escape.
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const firstName = seller?.first_name || "";
  const lastName = seller?.last_name || "";

  const sellerName =
    `${firstName} ${lastName}`.trim() ||
    seller?.name ||
    "Seller";

  const sellerEmail = seller?.email || "No email available";

  const sellerInitial = sellerName.charAt(0).toUpperCase();

  const sellerRole =
    seller?.roles?.[0]?.name ||
    seller?.role ||
    "Store Owner";

  // Local session logout.
  const handleLogout = () => {
    setProfileOpen(false);

    localStorage.removeItem("styla_access_token");
    localStorage.removeItem("styla_refresh_token");
    localStorage.removeItem("styla_logged_in");
    localStorage.removeItem("styla_user");

    router.replace("/login");
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    // Search navigation can be connected when a seller-wide
    // search route or API is available.
    console.log("Seller search:", query);
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white px-4 sm:px-5 md:px-8">

      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">

        {/* Mobile Menu */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open seller navigation"
          className="shrink-0 rounded-lg p-2 text-gray-600 transition hover:bg-gray-100 hover:text-red-500 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="hidden min-w-0 sm:block">
          <h2 className="text-sm font-bold text-gray-800">
            Seller Dashboard
          </h2>

          <p className="text-xs text-gray-400">
            Manage your store and business
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3 md:gap-5">

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="hidden w-[220px] items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 transition focus-within:border-red-300 focus-within:bg-white lg:flex"
        >
          <Search size={17} className="shrink-0 text-gray-400" />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search anything..."
            aria-label="Search seller dashboard"
            className="w-full bg-transparent text-xs text-gray-700 outline-none placeholder:text-gray-400"
          />
        </form>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            aria-haspopup="true"
            className="relative rounded-xl border border-gray-100 p-2.5 text-gray-600 transition hover:bg-gray-50 hover:text-red-500"
          >
            <Bell size={19} />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-14 z-50 w-[min(300px,calc(100vw-32px))] rounded-xl border border-gray-100 bg-white p-4 shadow-xl">

              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-800">
                  Notifications
                </h3>
              </div>

              <div className="mt-5 flex flex-col items-center py-5 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                  <Bell size={21} />
                </div>

                <p className="mt-3 text-sm font-semibold text-gray-700">
                  No notifications yet
                </p>

                <p className="mt-1 max-w-[220px] text-xs leading-5 text-gray-400">
                  Your order updates, inventory alerts and other
                  notifications will appear here.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="hidden h-9 w-px bg-gray-200 sm:block" />

        {/* Seller Profile */}
        <div className="relative" ref={profileRef}>

          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            aria-label="Open seller profile menu"
            aria-expanded={profileOpen}
            aria-haspopup="true"
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-gray-50 sm:gap-2.5"
          >
            {/* Avatar */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-600">
              {sellerInitial}
            </div>

            {/* Seller Details */}
            <div className="hidden text-left sm:block">
              <p className="max-w-[130px] truncate text-xs font-bold text-gray-800">
                {sellerName}
              </p>

              <p className="max-w-[130px] truncate text-[10px] text-gray-400">
                {sellerRole}
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-gray-400 transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 top-14 z-50 w-[min(240px,calc(100vw-32px))] overflow-hidden rounded-xl border border-gray-100 bg-white py-2 shadow-xl">

              {/* Profile Header */}
              <div className="border-b border-gray-100 px-4 py-3">
                <p className="truncate text-xs font-bold text-gray-800">
                  {sellerName}
                </p>

                <p className="mt-1 truncate text-[10px] text-gray-400">
                  {sellerEmail}
                </p>
              </div>

              {/* My Store */}
              <Link
                href="/seller/store-profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-xs text-gray-600 transition hover:bg-gray-50 hover:text-red-500"
              >
                <Store size={16} />
                My Store
              </Link>

              {/* My Profile */}
              <Link
                href="/seller/settings/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-xs text-gray-600 transition hover:bg-gray-50 hover:text-red-500"
              >
                <UserRound size={16} />
                My Profile
              </Link>

              {/* Settings */}
              <Link
                href="/seller/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-xs text-gray-600 transition hover:bg-gray-50 hover:text-red-500"
              >
                <Settings size={16} />
                Settings
              </Link>

              {/* Logout */}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-xs font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
