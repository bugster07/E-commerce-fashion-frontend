
"use client";

import Link from "next/link";
import {
  User,
  Bell,
  Store,
  ShieldCheck,
  CreditCard,
  ChevronRight,
  Settings,
  Lock,
} from "lucide-react";

const settingsGroups = [
  {
    title: "Account Settings",
    description: "Manage your personal account information.",
    items: [
      {
        title: "Profile Information",
        description: "Update your name, email and contact details.",
        icon: User,
        href: "/seller/settings/profile",
      },
      {
        title: "Password & Security",
        description: "Manage your password and account security.",
        icon: Lock,
        href: "/seller/settings/profile",
      },
    ],
  },
  {
    title: "Store Settings",
    description: "Manage your store preferences and information.",
    items: [
      {
        title: "Store Profile",
        description: "Edit your store name, logo and business details.",
        icon: Store,
        href: "/seller/store-profile",
      },
      {
        title: "Payment Settings",
        description: "View your payout and payment information.",
        icon: CreditCard,
        href: "/seller/payments",
      },
    ],
  },
  {
    title: "Communication",
    description: "Control how you receive store notifications.",
    items: [
      {
        title: "Notifications",
        description: "Choose which alerts and updates you receive.",
        icon: Bell,
        href: "/seller/settings/notifications",
      },
    ],
  },
];

export default function SellerSettingsPage() {
  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your seller account and store preferences.
        </p>
      </div>

      {/* Overview */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Settings size={26} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">
              Seller Preferences
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Configure your account and store settings from one place.
            </p>
          </div>
        </div>
      </div>

      {/* Settings Groups */}
      {settingsGroups.map((group) => (
        <section key={group.title} className="space-y-3">
          <div>
            <h2 className="font-semibold text-gray-900">
              {group.title}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {group.description}
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
            {group.items.map((item, index) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href + item.title}
                  href={item.href}
                  className={`group flex items-center justify-between gap-4 p-5 transition hover:bg-gray-50 ${
                    index !== group.items.length - 1
                      ? "border-b border-gray-100"
                      : ""
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="shrink-0 rounded-xl bg-red-50 p-3 text-red-600 transition group-hover:bg-red-100">
                      <Icon size={21} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <ChevronRight
                    size={19}
                    className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-red-500"
                  />
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      {/* Security Notice */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <ShieldCheck
            size={22}
            className="mt-0.5 shrink-0 text-green-600"
          />

          <div>
            <h3 className="font-semibold text-gray-900">
              Account Security
            </h3>
            <p className="mt-1 text-sm leading-6 text-gray-500">
              Keep your account credentials secure. Never share your
              password or verification codes with anyone.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
