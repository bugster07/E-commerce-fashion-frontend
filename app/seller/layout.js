
"use client";

import { useState } from "react";
import SellerSidebar from "../../components/seller/SellerSidebar";
import SellerNavbar from "../../components/seller/SellerNavbar";

export default function SellerLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      <SellerSidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div
        className={`min-h-screen transition-all duration-300 ${
          collapsed ? "lg:ml-[82px]" : "lg:ml-[260px]"
        }`}
      >
        <SellerNavbar onMenuClick={() => setMobileOpen(true)} />

        <main className="p-4 sm:p-6 lg:p-7">
          {children}
        </main>
      </div>
    </div>
  );
}
