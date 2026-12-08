"use client";

import Navbar from "./Navbar";

export default function StaticPageNavbar() {
  return (
    <Navbar
      cat="All"
      setCat={() => {}}
      q=""
      setQ={() => {}}
      wishCount={0}
      bagCount={0}
      onBagClick={() => {
        window.location.href = "/cart";
      }}
      isDark={false}
      onThemeToggle={() => {}}
    />
  );
}