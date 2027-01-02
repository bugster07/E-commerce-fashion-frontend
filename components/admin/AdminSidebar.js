
"use client";

import { useEffect, useState } from "react";
import { useTenant } from "../../lib/tenant/TenantContext";
import { filterNav } from "../../lib/tenant/access";
import { Brand } from "../shared/Access";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  ShoppingCart,
  Store,
  Users,
  Package,
  Layers3,
  Boxes,
  Truck,
  Tags,
  Percent,
  BarChart3,
  ShieldCheck,
  Settings,
  HelpCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  FolderTree,
  SlidersHorizontal,
  GitBranch,
  Settings2,
  FileText,
  Headphones,
  CircleHelp,
  UserCog,
  Building2,
  Wallet,
  MessageSquare,
  Receipt,
  ClipboardList,
  Menu,
} from "lucide-react";

const mainMenu = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    name: "Orders",
    href: "/admin/orders",
    icon: ShoppingCart,
  },
  { name: "Banners", href: "/admin/banners", icon: ShoppingCart },
  { name: "Theme Builder", href: "/admin/builder/theme-overview", icon: ShoppingCart },
  { name: "App Reviews", href: "/admin/app-reviews", icon: ShoppingCart },
  { name: "Product Visibility", href: "/admin/product-views", icon: ShoppingCart },
  {
    name: "Vendors",
    href: "/admin/vendors",
    icon: Store,
  },
  {
    name: "Customers",
    href: "/admin/customers",
    icon: Users,
  },
  {
    name: "Products",
    href: "/admin/products",
    icon: Package,
  },
  {
    name: "Inventory",
    icon: Boxes,
    children: [
      {
        name: "Inventory Overview",
        href: "/admin/inventory",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    name: "Catalog",
    icon: Layers3,
    children: [
      {
        name: "Catalog Overview",
        href: "/admin/catalog",
        icon: LayoutDashboard,
      },
      {
        name: "Categories",
        href: "/admin/catalog/categories",
        icon: FolderTree,
      },
      {
        name: "Products",
        href: "/admin/catalog/products",
        icon: Package,
      },
      {
        name: "Brands",
        href: "/admin/catalog/brands",
        icon: Tags,
      },
      {
        name: "Attributes",
        href: "/admin/catalog/attributes",
        icon: SlidersHorizontal,
      },
      {
        name: "Attribute Options",
        href: "/admin/catalog/attribute-options",
        icon: Settings2,
      },
      {
        name: "Category Attributes",
        href: "/admin/catalog/category-attributes",
        icon: GitBranch,
      },
      {
        name: "Variants",
        href: "/admin/catalog/variants",
        icon: Boxes,
      },
      {
        name: "Tax Rates",
        href: "/admin/catalog/tax-rates",
        icon: Percent,
      },
    ],
  },
  {
    name: "Shipping",
    icon: Truck,
    children: [
      {
        name: "Shipping Overview",
        href: "/admin/shipping",
        icon: LayoutDashboard,
      },
      {
        name: "Methods",
        href: "/admin/shipping/methods",
        icon: Truck,
      },
      {
        name: "Zones",
        href: "/admin/shipping/zones",
        icon: Store,
      },
      {
        name: "Zone Rules",
        href: "/admin/shipping/zone-rules",
        icon: ClipboardList,
      },
    ],
  },
  {
    name: "Tenants / Stores",
    href: "/admin/tenants",
    icon: Building2,
  },
  {
    name: "Commissions",
    href: "/admin/commissions",
    icon: Percent,
  },
  {
    name: "Payouts",
    href: "/admin/payouts",
    icon: Wallet,
  },
  {
    name: "Coupons",
    href: "/admin/coupons",
    icon: Tags,
  },
  {
    name: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    name: "Reviews",
    href: "/admin/reviews",
    icon: MessageSquare,
  },
  {
    name: "Staff",
    href: "/admin/staff",
    icon: UserCog,
  },
  {
    name: "Roles & Permissions",
    href: "/admin/permissions",
    icon: ShieldCheck,
  },
  {
    name: "Invoices",
    href: "/admin/invoices",
    icon: Receipt,
  },
];

const settingsMenu = [
  {
    name: "General Settings",
    href: "/admin/settings",
    icon: Settings,
  },
  {
    name: "Commission Settings",
    href: "/admin/settings/commissions",
    icon: Percent,
  },
  {
    name: "Notifications",
    href: "/admin/settings/notifications",
    icon: MessageSquare,
  },
  {
    name: "Security",
    href: "/admin/settings/security",
    icon: ShieldCheck,
  },
  {
    name: "Admin Profile",
    href: "/admin/settings/profile",
    icon: Users,
  },
];

const helpMenu = [
  {
    name: "Contact Support",
    href: "/admin/support",
    icon: Headphones,
  },
  {
    name: "Help Center",
    href: "/admin/help",
    icon: CircleHelp,
  },
  {
    name: "Documentation",
    href: "/admin/documentation",
    icon: FileText,
  },
];

function isActivePath(pathname, href, exact = false) {
  if (exact) return pathname === href;

  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarLink({
  item,
  pathname,
  collapsed,
  onNavigate,
}) {
  const Icon = item.icon;

  const active = isActivePath(
    pathname,
    item.href,
    item.exact
  );

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.name : undefined}
      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
        active
          ? "bg-red-50 text-red-600"
          : "text-slate-600 hover:bg-slate-50 hover:text-red-600"
      } ${collapsed ? "justify-center px-2" : ""}`}
    >
      {active && (
        <span className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-red-600" />
      )}

      <Icon
        size={19}
        strokeWidth={active ? 2.4 : 1.9}
        className={`shrink-0 ${
          active
            ? "text-red-600"
            : "text-slate-500 group-hover:text-red-600"
        }`}
      />

      {!collapsed && (
        <span className="flex-1 truncate">
          {item.name}
        </span>
      )}

      {collapsed && (
        <span className="pointer-events-none absolute left-full z-[70] ml-3 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100">
          {item.name}
        </span>
      )}
    </Link>
  );
}

export default function AdminSidebar({
  collapsed = false,
  setCollapsed = () => {},
  mobileOpen = false,
  setMobileOpen = () => {},
}) {
  const pathname = usePathname();

  const access = useTenant();
  const [openGroups, setOpenGroups] = useState({
    Catalog: pathname.startsWith("/admin/catalog"),
    Inventory: pathname.startsWith("/admin/inventory"),
    Shipping: pathname.startsWith("/admin/shipping"),
  });

  const [settingsOpen, setSettingsOpen] = useState(
    pathname.startsWith("/admin/settings")
  );

  const [helpOpen, setHelpOpen] = useState(
    pathname.startsWith("/admin/support") ||
    pathname.startsWith("/admin/help") ||
    pathname.startsWith("/admin/documentation")
  );

  useEffect(() => {
    setOpenGroups((previous) => ({
      ...previous,
      Catalog:
        previous.Catalog ||
        pathname.startsWith("/admin/catalog"),
      Inventory:
        previous.Inventory ||
        pathname.startsWith("/admin/inventory"),
      Shipping:
        previous.Shipping ||
        pathname.startsWith("/admin/shipping"),
    }));

    if (pathname.startsWith("/admin/settings")) {
      setSettingsOpen(true);
    }

    if (
      pathname.startsWith("/admin/support") ||
      pathname.startsWith("/admin/help") ||
      pathname.startsWith("/admin/documentation")
    ) {
      setHelpOpen(true);
    }
  }, [pathname]);

  const handleNavigate = () => {
    setMobileOpen(false);
  };

  const toggleGroup = (name) => {
    if (collapsed) {
      setCollapsed(false);
      setOpenGroups((previous) => ({
        ...previous,
        [name]: true,
      }));
      return;
    }

    setOpenGroups((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  };

  const renderGroup = (item) => {
    const Icon = item.icon;

    const groupActive = item.children.some((child) =>
      isActivePath(pathname, child.href)
    );

    const isOpen = !!openGroups[item.name];

    return (
      <div key={item.name}>
        <button
          type="button"
          onClick={() => toggleGroup(item.name)}
          title={collapsed ? item.name : undefined}
          aria-expanded={collapsed ? false : isOpen}
          className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
            groupActive
              ? "bg-red-50 text-red-600"
              : "text-slate-600 hover:bg-slate-50 hover:text-red-600"
          } ${collapsed ? "justify-center px-2" : ""}`}
        >
          {groupActive && (
            <span className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-red-600" />
          )}

          <Icon
            size={19}
            className={`shrink-0 ${
              groupActive
                ? "text-red-600"
                : "text-slate-500 group-hover:text-red-600"
            }`}
          />

          {!collapsed && (
            <>
              <span className="flex-1 text-left">
                {item.name}
              </span>

              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </>
          )}

          {collapsed && (
            <span className="pointer-events-none absolute left-full z-[70] ml-3 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100">
              {item.name}
            </span>
          )}
        </button>

        {!collapsed && isOpen && (
          <div className="ml-5 mt-1 space-y-1 border-l border-slate-200 pl-3">
            {item.children.map((child) => (
              <SidebarLink
                key={child.href}
                item={child}
                pathname={pathname}
                collapsed={false}
                onNavigate={handleNavigate}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderSection = (
    title,
    items,
    isOpen,
    setIsOpen,
    sectionIcon
  ) => {
    const SectionIcon = sectionIcon;

    const sectionActive = items.some((item) =>
      isActivePath(pathname, item.href)
    );

    return (
      <div className="space-y-1">
        {!collapsed && (
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`flex w-full items-center gap-3 px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition ${
              sectionActive
                ? "text-red-600"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <SectionIcon size={15} />
            <span className="flex-1 text-left">{title}</span>
            <ChevronDown
              size={14}
              className={`transition-transform ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        )}

        {collapsed && (
          <div className="my-2 border-t border-slate-200" />
        )}

        {isOpen && (
          <div className="space-y-1">
            {items.map((item) => (
              <SidebarLink
                key={item.href}
                item={item}
                pathname={pathname}
                collapsed={collapsed}
                onNavigate={handleNavigate}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      className={`flex h-screen shrink-0 flex-col border-r border-slate-200 bg-white transition-all duration-300 ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand */}
      <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-slate-100 px-4">
        <Link
          href="/admin"
          onClick={handleNavigate}
          className="flex min-w-0 items-center gap-2"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-md shadow-red-200">
            <Store size={22} />
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                <Brand fallback={<>Styla<span className="text-red-600">.</span></>} />
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Super Admin
              </p>
            </div>
          )}
        </Link>

        {/* Mobile close */}
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 md:hidden"
        >
          <X size={19} />
        </button>
      </div>

      {/* Collapse button - Desktop */}
      <div
        className={`hidden border-b border-slate-100 py-3 md:flex ${
          collapsed ? "justify-center px-2" : "justify-end px-4"
        }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={
            collapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          {collapsed ? (
            <ChevronRight size={17} />
          ) : (
            <ChevronLeft size={17} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 [scrollbar-width:thin]">
        {!collapsed && (
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>
        )}

        {filterNav(mainMenu, access).map((item) =>
          item.children ? (
            renderGroup(item)
          ) : (
            <SidebarLink
              key={item.href}
              item={item}
              pathname={pathname}
              collapsed={collapsed}
              onNavigate={handleNavigate}
            />
          )
        )}

        <div className="my-4 border-t border-slate-100" />

        {renderSection(
          "Settings",
          settingsMenu,
          settingsOpen,
          setSettingsOpen,
          Settings
        )}

        <div className="my-3 border-t border-slate-100" />

        {renderSection(
          "Need Help",
          helpMenu,
          helpOpen,
          setHelpOpen,
          HelpCircle
        )}
      </nav>

      {/* Footer */}
      <div className="shrink-0 border-t border-slate-100 p-3">
        <div
          className={`flex items-center gap-3 rounded-xl bg-slate-50 p-3 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-600">
            SA
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-800">
                Super Admin
              </p>
              <p className="text-xs text-slate-400">
                Platform Administrator
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
