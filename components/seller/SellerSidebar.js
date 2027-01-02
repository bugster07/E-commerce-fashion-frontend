
"use client";

import { Brand } from "../shared/Access";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Boxes,
  Users,
  TicketPercent,
  Star,
  BarChart3,
  Wallet,
  Store,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", href: "/seller", icon: LayoutDashboard },
  { label: "Products", href: "/seller/products", icon: Package },
  { label: "Orders", href: "/seller/orders", icon: ShoppingBag },
  { label: "Product Visibility", href: "/seller/product-visibility", icon: ExternalLink },
  { label: "Inventory", href: "/seller/inventory", icon: Boxes },
  { label: "Customers", href: "/seller/customers", icon: Users },
  {
    label: "Discounts & Coupons",
    href: "/seller/discounts",
    icon: TicketPercent,
  },
  { label: "Reviews", href: "/seller/reviews", icon: Star },
  { label: "Analytics", href: "/seller/analytics", icon: BarChart3 },
  { label: "Payments", href: "/seller/payments", icon: Wallet },
  { label: "Store Profile", href: "/seller/store-profile", icon: Store },
  { label: "Settings", href: "/seller/settings", icon: Settings },
];

export default function SellerSidebar({
  mobileOpen,
  setMobileOpen,
  collapsed,
  setCollapsed,
}) {
  const pathname = usePathname();

  // Close mobile sidebar whenever the route changes.
  useEffect(() => {
    if (mobileOpen) {
      setMobileOpen(false);
    }
  }, [pathname, mobileOpen, setMobileOpen]);

  // Determine active navigation item.
  const isActive = (href) => {
    if (href === "/seller") {
      return pathname === "/seller";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMobileSidebar = () => {
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeMobileSidebar}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Seller navigation"
        className={`
          fixed left-0 top-0 z-50
          flex h-screen flex-col
          border-r border-gray-100 bg-white
          shadow-sm lg:shadow-none
          transition-all duration-300 ease-in-out
          w-[260px]
          ${collapsed ? "lg:w-[82px]" : "lg:w-[260px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Header */}
        <div className="relative flex h-[72px] shrink-0 items-center justify-between border-b border-gray-100 px-5">
          {!collapsed ? (
            <Link
              href="/seller"
              onClick={closeMobileSidebar}
              className="text-2xl font-extrabold tracking-tight text-red-500"
            >
              <Brand fallback="STYLA" />
              <span className="ml-1 text-xs font-medium text-gray-500">
                SELLER
              </span>
            </Link>
          ) : (
            <Link
              href="/seller"
              onClick={closeMobileSidebar}
              className="mx-auto text-2xl font-extrabold text-red-500"
            >
              S
            </Link>
          )}

          {/* Desktop Collapse Button */}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="
              absolute -right-3 top-1/2 z-10 hidden
              h-7 w-7 -translate-y-1/2
              items-center justify-center
              rounded-full border border-gray-200
              bg-white text-gray-500 shadow-sm
              transition hover:border-red-300
              hover:bg-red-50 hover:text-red-500
              lg:flex
            "
          >
            {collapsed ? (
              <ChevronRight size={16} />
            ) : (
              <ChevronLeft size={16} />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={closeMobileSidebar}
            aria-label="Close menu"
            className="
              rounded-lg p-2 text-gray-500
              transition hover:bg-gray-100
              hover:text-red-500 lg:hidden
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {!collapsed && (
            <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-widest text-gray-400">
              Main Menu
            </p>
          )}

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileSidebar}
                title={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={`
                  group relative flex items-center gap-3
                  rounded-lg px-3 py-3
                  text-sm font-medium
                  transition-all duration-200
                  ${
                    active
                      ? "bg-red-50 text-red-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-red-500"
                  }
                  ${collapsed ? "justify-center" : ""}
                `}
              >
                <Icon
                  size={19}
                  strokeWidth={active ? 2.3 : 1.9}
                  className="shrink-0"
                />

                {!collapsed && (
                  <span className="truncate">{item.label}</span>
                )}

                {!collapsed && active && (
                  <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-red-500" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Navigation */}
        <div className="shrink-0 space-y-1 border-t border-gray-100 p-3">
          {/* Back to Store */}
          <Link
            href="/"
            onClick={closeMobileSidebar}
            title={collapsed ? "Back to Store" : undefined}
            className={`
              flex items-center gap-3
              rounded-lg px-3 py-3
              text-sm font-medium text-gray-600
              transition hover:bg-gray-50 hover:text-red-500
              ${collapsed ? "justify-center" : ""}
            `}
          >
            <ExternalLink size={18} className="shrink-0" />
            {!collapsed && <span>Back to Store</span>}
          </Link>

          {/* Help & Support */}
          <Link
            href="/seller/settings"
            onClick={closeMobileSidebar}
            title={collapsed ? "Help & Support" : undefined}
            className={`
              flex items-center gap-3
              rounded-lg px-3 py-3
              text-sm font-medium text-gray-600
              transition hover:bg-gray-50 hover:text-red-500
              ${collapsed ? "justify-center" : ""}
            `}
          >
            <HelpCircle size={18} className="shrink-0" />
            {!collapsed && <span>Help & Support</span>}
          </Link>
        </div>
      </aside>
    </>
  );
}
