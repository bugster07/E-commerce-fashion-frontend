
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingCart,
  Users,
  Wallet,
  CreditCard,
  Tag,
  BarChart3,
  Settings,
  Headset,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  Percent,
  Bell,
  ShieldCheck,
  User,
  MessageCircle,
  BookOpen,
  CircleHelp,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Vendors", href: "/admin/vendors", icon: Store },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Customers", href: "/admin/customers", icon: Users },
  { name: "Commissions", href: "/admin/commissions", icon: Wallet },
  { name: "Payouts", href: "/admin/payouts", icon: CreditCard },
  { name: "Coupons", href: "/admin/coupons", icon: Tag },
  { name: "Analytics", href: "/admin/analytics", icon: BarChart3 },
];

const settingsItems = [
  { name: "General", tab: "general", icon: SlidersHorizontal },
  { name: "Commission", tab: "commission", icon: Percent },
  { name: "Notifications", tab: "notifications", icon: Bell },
  { name: "Security", tab: "security", icon: ShieldCheck },
  { name: "Admin Profile", tab: "profile", icon: User },
];

const helpItems = [
  { name: "Contact Support", icon: MessageCircle },
  { name: "Help Center", icon: BookOpen },
  { name: "FAQs", icon: CircleHelp },
];

export default function AdminSidebar({ collapsed, setCollapsed }) {
  const pathname = usePathname();

  const [settingsOpen, setSettingsOpen] = useState(
    pathname.startsWith("/admin/settings")
  );

  const [helpOpen, setHelpOpen] = useState(false);

  const handleSectionToggle = (section) => {
    if (collapsed) {
      setCollapsed(false);

      if (section === "settings") setSettingsOpen(true);
      if (section === "help") setHelpOpen(true);

      return;
    }

    if (section === "settings") {
      setSettingsOpen((prev) => !prev);
    }

    if (section === "help") {
      setHelpOpen((prev) => !prev);
    }
  };

  const isSettingsActive = pathname.startsWith("/admin/settings");

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-gray-200 bg-white transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo */}
      <div
        className={`flex h-20 shrink-0 items-center border-b border-gray-100 ${
          collapsed
            ? "justify-center px-2"
            : "justify-between px-5"
        }`}
      >
        {!collapsed ? (
          <div>
            <h1 className="text-2xl font-bold text-red-600">
              Styla.
            </h1>
            <p className="text-xs text-gray-400">
              Super Admin
            </p>
          </div>
        ) : (
          <span className="text-2xl font-bold text-red-600">
            S.
          </span>
        )}

        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
        >
          {collapsed ? (
            <ChevronRight size={19} />
          ) : (
            <ChevronLeft size={19} />
          )}
        </button>
      </div>

      {/* Main Navigation */}
      <div
        className={`flex-1 overflow-y-auto py-6 ${
          collapsed ? "px-3" : "px-4"
        }`}
      >
        {!collapsed && (
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>
        )}

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;

            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                title={collapsed ? item.name : undefined}
                className={`flex items-center rounded-lg py-3 text-sm font-medium transition-all duration-200 ${
                  collapsed
                    ? "justify-center px-0"
                    : "gap-3 px-3"
                } ${
                  active
                    ? "bg-red-50 text-red-600"
                    : "text-gray-500 hover:bg-red-50 hover:text-red-600"
                }`}
              >
                <Icon size={19} className="shrink-0" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Sections */}
      <div
        className={`shrink-0 border-t border-gray-100 py-4 ${
          collapsed ? "px-3" : "px-4"
        }`}
      >
        {/* Settings Section */}
        <div>
          <button
            type="button"
            onClick={() => handleSectionToggle("settings")}
            title={collapsed ? "Settings" : undefined}
            aria-expanded={!collapsed && settingsOpen}
            className={`flex w-full items-center rounded-lg py-3 text-sm font-medium transition ${
              collapsed
                ? "justify-center px-0"
                : "justify-between px-3"
            } ${
              isSettingsActive
                ? "bg-red-50 text-red-600"
                : "text-gray-500 hover:bg-red-50 hover:text-red-600"
            }`}
          >
            <span className="flex items-center gap-3">
              <Settings size={19} className="shrink-0" />
              {!collapsed && "Settings"}
            </span>

            {!collapsed && (
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  settingsOpen ? "rotate-180" : ""
                }`}
              />
            )}
          </button>

          {!collapsed && settingsOpen && (
            <div className="ml-5 mt-1 space-y-1 border-l border-gray-200 pl-3">
              {settingsItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.tab}
                    href={`/admin/settings?tab=${item.tab}`}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Icon size={15} className="shrink-0" />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Need Help Section */}
        <div className="mt-2">
          <button
            type="button"
            onClick={() => handleSectionToggle("help")}
            title={collapsed ? "Need Help?" : undefined}
            aria-expanded={!collapsed && helpOpen}
            className={`flex w-full items-center rounded-lg py-3 text-sm font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-600 ${
              collapsed
                ? "justify-center px-0"
                : "justify-between px-3"
            }`}
          >
            <span className="flex items-center gap-3">
              <Headset size={19} className="shrink-0" />
              {!collapsed && "Need Help?"}
            </span>

            {!collapsed && (
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  helpOpen ? "rotate-180" : ""
                }`}
              />
            )}
          </button>

          {!collapsed && helpOpen && (
            <div className="ml-5 mt-1 space-y-1 border-l border-gray-200 pl-3">
              {helpItems.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      // Connect support routes/actions here later.
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Icon size={15} className="shrink-0" />
                    {item.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
