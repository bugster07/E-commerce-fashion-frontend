
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  Store,
  Truck,
  Users,
  ShieldCheck,
  Settings,
  Headset,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Tags,
  Layers,
  SlidersHorizontal,
  Percent,
  User,
  MessageCircle,
  BookOpen,
  CircleHelp,
  FolderTree,
  Shapes,
  PackageCheck,
  MapPin,
  Route,
  ClipboardList,
  AlertTriangle,
  PackageX,
  KeyRound,
  X,
} from "lucide-react";

/* NAVIGATION DATA */

const mainItems = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Tenants / Stores", href: "/admin/tenants", icon: Store },
  { name: "Staff", href: "/admin/staff", icon: Users },
];

const catalogItems = [
  { name: "Products", href: "/admin/catalog/products", icon: Package },
  { name: "Categories", href: "/admin/catalog/categories", icon: FolderTree },
  { name: "Brands", href: "/admin/catalog/brands", icon: Tags },
  { name: "Attributes", href: "/admin/catalog/attributes", icon: SlidersHorizontal },
  { name: "Attribute Options", href: "/admin/catalog/attribute-options", icon: ClipboardList },
  { name: "Category Attributes", href: "/admin/catalog/category-attributes", icon: Layers },
  { name: "Variants", href: "/admin/catalog/variants", icon: Shapes },
  { name: "Tax Rates", href: "/admin/catalog/tax-rates", icon: Percent },
];

const inventoryItems = [
  { name: "All Inventory", href: "/admin/inventory", icon: Boxes },
  { name: "Low Stock", href: "/admin/inventory/low-stock", icon: AlertTriangle },
  { name: "Out of Stock", href: "/admin/inventory/out-of-stock", icon: PackageX },
];

const shippingItems = [
  { name: "Shipping Methods", href: "/admin/shipping/methods", icon: Truck },
  { name: "Shipping Zones", href: "/admin/shipping/zones", icon: MapPin },
  { name: "Zone Rules", href: "/admin/shipping/zone-rules", icon: Route },
  { name: "Shipping Rates", href: "/admin/shipping/rates", icon: ClipboardList },
];

const accessItems = [
  { name: "Roles", href: "/admin/roles", icon: ShieldCheck },
  { name: "Permissions", href: "/admin/permissions", icon: KeyRound },
];

const settingsItems = [
  { name: "Store Profile", href: "/admin/settings/profile", icon: User },
  { name: "Configuration", href: "/admin/settings/configuration", icon: SlidersHorizontal },
];

const helpItems = [
  { name: "Contact Support", icon: MessageCircle },
  { name: "Help Center", icon: BookOpen },
  { name: "FAQs", icon: CircleHelp },
];

/* HELPERS */

function isRouteActive(pathname, href) {
  if (href === "/admin") return pathname === "/admin";

  return pathname === href || pathname.startsWith(`${href}/`);
}

/* NORMAL LINK */

function NavLink({ item, collapsed, pathname, onNavigate }) {
  const Icon = item.icon;
  const active = isRouteActive(pathname, item.href);

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.name : undefined}
      aria-current={active ? "page" : undefined}
      className={`flex items-center rounded-lg py-3 text-sm font-medium transition-all ${
        collapsed ? "justify-center px-0" : "gap-3 px-3"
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
}

/* DROPDOWN GROUP */

function NavGroup({
  title,
  icon: Icon,
  items,
  collapsed,
  setCollapsed,
  pathname,
  onNavigate,
}) {
  const groupActive = items.some((item) =>
    isRouteActive(pathname, item.href)
  );

  const [open, setOpen] = useState(groupActive);

  useEffect(() => {
    if (groupActive) setOpen(true);
  }, [groupActive]);

  const handleToggle = () => {
    if (collapsed) {
      setCollapsed(false);
      setOpen(true);
      return;
    }

    setOpen((prev) => !prev);
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleToggle}
        title={collapsed ? title : undefined}
        aria-expanded={!collapsed && open}
        className={`flex w-full items-center rounded-lg py-3 text-sm font-medium transition ${
          collapsed ? "justify-center px-0" : "justify-between px-3"
        } ${
          groupActive
            ? "bg-red-50 text-red-600"
            : "text-gray-500 hover:bg-red-50 hover:text-red-600"
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon size={19} className="shrink-0" />
          {!collapsed && title}
        </span>

        {!collapsed && (
          <ChevronDown
            size={16}
            className={`transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        )}
      </button>

      {!collapsed && open && (
        <div className="ml-5 mt-1 space-y-1 border-l border-gray-200 pl-3">
          {items.map((item) => {
            const ItemIcon = item.icon;
            const active = isRouteActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                  active
                    ? "bg-red-50 text-red-600"
                    : "text-gray-500 hover:bg-red-50 hover:text-red-600"
                }`}
              >
                <ItemIcon size={15} className="shrink-0" />
                {item.name}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ADMIN SIDEBAR */

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  const pathname = usePathname();

  const [settingsOpen, setSettingsOpen] = useState(
    pathname.startsWith("/admin/settings")
  );

  const [helpOpen, setHelpOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  useEffect(() => {
    if (pathname.startsWith("/admin/settings")) {
      setSettingsOpen(true);
    }
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  const handleBottomToggle = (section) => {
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

  const settingsActive = pathname.startsWith("/admin/settings");

  return (
    <>
      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex h-screen shrink-0 flex-col
          border-r border-gray-200 bg-white shadow-xl
          transition-all duration-300
          md:sticky md:top-0 md:z-20 md:translate-x-0 md:shadow-none
          ${collapsed ? "md:w-20" : "md:w-64"}
          w-72
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* LOGO */}

        <div
          className={`flex h-20 shrink-0 items-center border-b border-gray-100 ${
            collapsed ? "md:justify-center px-4" : "justify-between px-5"
          }`}
        >
          <div className="md:hidden">
            <h1 className="text-2xl font-bold text-red-600">Styla.</h1>
            <p className="text-xs text-gray-400">Super Admin</p>
          </div>

          <div className="hidden md:block">
            {collapsed ? (
              <span className="text-2xl font-bold text-red-600">S.</span>
            ) : (
              <>
                <h1 className="text-2xl font-bold text-red-600">Styla.</h1>
                <p className="text-xs text-gray-400">Super Admin</p>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={closeMobile}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 md:hidden"
          >
            <X size={21} />
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 md:block"
          >
            {collapsed ? (
              <ChevronRight size={19} />
            ) : (
              <ChevronLeft size={19} />
            )}
          </button>
        </div>

        {/* MAIN NAVIGATION */}

        <div
          className={`flex-1 overflow-y-auto py-6 ${
            collapsed ? "md:px-3 px-4" : "px-4"
          }`}
        >
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          <nav className="space-y-1">
            {mainItems.slice(0, 2).map((item) => (
              <NavLink
                key={item.href}
                item={item}
                collapsed={collapsed}
                pathname={pathname}
                onNavigate={closeMobile}
              />
            ))}

            <NavGroup
              title="Catalog"
              icon={PackageCheck}
              items={catalogItems}
              collapsed={collapsed}
              setCollapsed={setCollapsed}
              pathname={pathname}
              onNavigate={closeMobile}
            />

            <NavGroup
              title="Inventory"
              icon={Boxes}
              items={inventoryItems}
              collapsed={collapsed}
              setCollapsed={setCollapsed}
              pathname={pathname}
              onNavigate={closeMobile}
            />

            {mainItems.slice(2).map((item) => (
              <NavLink
                key={item.href}
                item={item}
                collapsed={collapsed}
                pathname={pathname}
                onNavigate={closeMobile}
              />
            ))}

            <NavGroup
              title="Shipping"
              icon={Truck}
              items={shippingItems}
              collapsed={collapsed}
              setCollapsed={setCollapsed}
              pathname={pathname}
              onNavigate={closeMobile}
            />

            <NavGroup
              title="Roles & Permissions"
              icon={ShieldCheck}
              items={accessItems}
              collapsed={collapsed}
              setCollapsed={setCollapsed}
              pathname={pathname}
              onNavigate={closeMobile}
            />
          </nav>
        </div>

        {/* BOTTOM NAVIGATION */}

        <div
          className={`shrink-0 border-t border-gray-100 py-4 ${
            collapsed ? "md:px-3 px-4" : "px-4"
          }`}
        >
          {/* SETTINGS */}

          <button
            type="button"
            onClick={() => handleBottomToggle("settings")}
            aria-expanded={!collapsed && settingsOpen}
            className={`flex w-full items-center rounded-lg py-3 text-sm font-medium transition ${
              collapsed ? "md:justify-center px-0" : "justify-between px-3"
            } ${
              settingsActive
                ? "bg-red-50 text-red-600"
                : "text-gray-500 hover:bg-red-50 hover:text-red-600"
            }`}
          >
            <span className="flex items-center gap-3">
              <Settings size={19} />
              <span className="md:hidden">Settings</span>
              <span className="hidden md:inline">
                {!collapsed && "Settings"}
              </span>
            </span>

            <ChevronDown
              size={16}
              className={`transition-transform ${
                settingsOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {!collapsed && settingsOpen && (
            <div className="ml-5 mt-1 space-y-1 border-l border-gray-200 pl-3">
              {settingsItems.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(pathname, item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobile}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition ${
                      active
                        ? "bg-red-50 text-red-600"
                        : "text-gray-500 hover:bg-red-50 hover:text-red-600"
                    }`}
                  >
                    <Icon size={15} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          )}

          {/* NEED HELP */}

          <button
            type="button"
            onClick={() => handleBottomToggle("help")}
            aria-expanded={!collapsed && helpOpen}
            className={`mt-2 flex w-full items-center rounded-lg py-3 text-sm font-medium text-gray-500 transition hover:bg-red-50 hover:text-red-600 ${
              collapsed ? "md:justify-center px-0" : "justify-between px-3"
            }`}
          >
            <span className="flex items-center gap-3">
              <Headset size={19} />
              <span className="md:hidden">Need Help?</span>
              <span className="hidden md:inline">
                {!collapsed && "Need Help?"}
              </span>
            </span>

            <ChevronDown
              size={16}
              className={`transition-transform ${
                helpOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {!collapsed && helpOpen && (
            <div className="ml-5 mt-1 space-y-1 border-l border-gray-200 pl-3">
              {helpItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.name}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-gray-400"
                  >
                    <Icon size={15} />
                    {item.name}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
