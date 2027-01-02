
"use client";

import { Brand } from "./shared/Access";

import { useEffect, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SITE_CONFIG } from "../lib/siteConfig";

const THEME_KEY = "styla_dark";
const AUTH_KEY = "styla_logged_in";

// Homepage section navigation
const SECTION_ROUTES = {
  "New Arrivals": "new-arrivals",
  Offers: "offers",
};

export default function Navbar({
  cat = "All",
  setCat,
  q = "",
  setQ,
  wishCount = 0,
  bagCount = 0,
  onThemeToggle,
  isDark,
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileCategory, setMobileCategory] = useState(null);
  const [localDark, setLocalDark] = useState(false);

  const navigation = SITE_CONFIG.navigation || [];
  const megaMenu = SITE_CONFIG.megaMenu || {};

  const currentDark =
    typeof isDark === "boolean" ? isDark : localDark;

  // INITIALIZE THEME
  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);

    const initialDark =
      savedTheme === "true" || savedTheme === "1";

    setLocalDark(initialDark);

    document.documentElement.classList.toggle(
      "dark",
      initialDark
    );
  }, []);

  // SYNC THEME
  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      currentDark
    );

    localStorage.setItem(
      THEME_KEY,
      String(currentDark)
    );
  }, [currentDark]);

  // CLOSE MENUS
  const closeMenus = () => {
    setActiveMenu(null);
    setMobileOpen(false);
    setMobileCategory(null);
  };

  // THEME TOGGLE
  const toggleTheme = () => {
    if (onThemeToggle) {
      onThemeToggle();
    } else {
      setLocalDark((prev) => !prev);
    }
  };

  // SCROLL TO HOMEPAGE SECTION
  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);

    if (!section) return false;

    const top =
      section.getBoundingClientRect().top +
      window.scrollY -
      72;

    window.scrollTo({
      top,
      behavior: "smooth",
    });

    return true;
  };

  // NAVBAR CATEGORY / SECTION NAVIGATION
  const handleNavigation = (item) => {
    const category = item.category;

    closeMenus();

    // Check whether item is a homepage section
    const sectionId = SECTION_ROUTES[category];

    if (sectionId) {
      // Already on homepage: smooth scroll
      if (pathname === "/") {
        if (!scrollToSection(sectionId)) {
          router.push(`/#${sectionId}`);
        } else {
          // Update URL hash without reloading
          window.history.replaceState(
            null,
            "",
            `/#${sectionId}`
          );
        }
      } else {
        // Other page: navigate to homepage section
        router.push(`/#${sectionId}`);
      }

      return;
    }

    // Actual product categories
    setCat?.(category);
    setQ?.("");

    const params = new URLSearchParams();

    if (category && category !== "All") {
      params.set("category", category);
    }

    router.push(`/products?${params.toString()}`);
  };

  // MEGA MENU SEARCH
  const handleSearch = (term) => {
    const searchTerm = String(term || "").trim();

    if (!searchTerm) return;

    closeMenus();

    setCat?.("All");
    setQ?.(searchTerm);

    router.push(
      `/products?search=${encodeURIComponent(searchTerm)}`
    );
  };

  // LOGO NAVIGATION
  const handleLogo = () => {
    closeMenus();

    setCat?.("All");
    setQ?.("");

    if (pathname === "/") {
      window.history.replaceState(null, "", "/");

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } else {
      router.push("/");
    }
  };

  // PROFILE NAVIGATION
  const handleProfileClick = () => {
    closeMenus();

    const isAuthenticated =
      localStorage.getItem(AUTH_KEY) === "true";

    router.push(
      isAuthenticated ? "/profile" : "/login"
    );
  };

  // WISHLIST NAVIGATION
  const handleWishlistClick = () => {
    closeMenus();
    router.push("/wishlist");
  };

  // BAG NAVIGATION
  const handleBagClick = () => {
    closeMenus();
    router.push("/cart");
  };

  // SEARCH ENTER
  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch(q);
    }
  };

  // The fixed header is taller on mobile, so the spacer follows its real height.
  const headerRef = useRef(null);
  const spacerRef = useRef(null);
  useEffect(() => {
    const header = headerRef.current;
    const observer = new ResizeObserver(() => {
      spacerRef.current.style.height = `${header.offsetHeight}px`;
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Holds the space taken by the fixed header */}
      <div aria-hidden="true" ref={spacerRef} className="h-[77px]" />

      {/* FIXED NAVBAR */}
      <header
        ref={headerRef}
        onMouseLeave={() => setActiveMenu(null)}
        className="fixed top-0 left-0 z-50 w-full border-b border-[#EAEAEA] bg-white text-[#282C3F] shadow-sm transition-colors dark:border-[#1F2937] dark:bg-[#111827] dark:text-white"
      >
        {/* MAIN NAVBAR */}
        <div className="relative mx-auto flex h-[76px] max-w-[1600px] items-center gap-5 px-4 lg:px-8">

          {/* LOGO */}
          <button
            type="button"
            onClick={handleLogo}
            className="shrink-0 text-3xl font-black tracking-tight text-[#FF3F6C]"
          >
            <Brand fallback={<>{SITE_CONFIG.brand.name}<span className="text-[#282C3F] dark:text-white">.</span></>} />
          </button>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden h-full flex-1 items-center justify-center gap-4 xl:flex">
            {navigation.map((item) => {
              const hasMenu = Boolean(
                megaMenu[item.category]?.length
              );

              const isSection = Boolean(
                SECTION_ROUTES[item.category]
              );

              const active =
                (!isSection && cat === item.category) ||
                activeMenu === item.category;

              return (
                <button
                  key={item.label}
                  type="button"
                  onMouseEnter={() =>
                    setActiveMenu(
                      hasMenu ? item.category : null
                    )
                  }
                  onClick={() => handleNavigation(item)}
                  className={`relative flex h-full shrink-0 items-center whitespace-nowrap text-[12px] font-extrabold tracking-wide transition hover:text-[#FF3F6C] ${active
                      ? "text-[#FF3F6C]"
                      : "text-[#282C3F] dark:text-gray-200"
                    }`}
                >
                  {item.label}

                  {active && (
                    <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#FF3F6C]" />
                  )}

                  {item.label === "STUDIO" && (
                    <span className="absolute -right-7 top-4 text-[9px] font-bold text-[#FF3F6C]">
                      NEW
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* DESKTOP SEARCH */}
          <div className="hidden min-w-0 max-w-[360px] flex-1 items-center rounded-md bg-[#F5F5F5] px-3 py-3 transition focus-within:bg-white focus-within:ring-1 focus-within:ring-[#FF3F6C] lg:flex dark:bg-[#0B1220] dark:focus-within:bg-[#0B1220]">

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="mr-3 h-4 w-4 shrink-0 text-gray-500"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              type="search"
              value={q}
              onChange={(e) => setQ?.(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search for products, brands and more"
              className="w-full bg-transparent text-xs text-[#282C3F] outline-none placeholder:text-gray-500 dark:text-white"
            />
          </div>

          {/* ACTION BUTTONS */}
          <div className="ml-auto flex shrink-0 items-center gap-3 sm:gap-6">

            {/* THEME */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex flex-col items-center gap-1 text-[#282C3F] transition hover:text-[#FF3F6C] dark:text-gray-200"
            >
              {currentDark ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-5 w-5"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="h-5 w-5"
                >
                  <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" />
                </svg>
              )}

              <span className="hidden text-[11px] font-bold sm:block">
                {currentDark ? "Light" : "Dark"}
              </span>
            </button>

            {/* PROFILE */}
            <button
              type="button"
              onClick={handleProfileClick}
              aria-label="Profile"
              className="flex flex-col items-center gap-1 text-[#282C3F] transition hover:text-[#FF3F6C] dark:text-gray-200"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
              </svg>

              <span className="hidden text-[11px] font-bold sm:block">
                Profile
              </span>
            </button>

            {/* WISHLIST */}
            <button
              type="button"
              onClick={handleWishlistClick}
              aria-label="Wishlist"
              className="relative flex flex-col items-center gap-1 text-[#282C3F] transition hover:text-[#FF3F6C] dark:text-gray-200"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <path d="M20.8 8.7c0 5.2-8.8 11-8.8 11S3.2 13.9 3.2 8.7A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z" />
              </svg>

              {wishCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[9px] font-bold text-white">
                  {wishCount}
                </span>
              )}

              <span className="hidden text-[11px] font-bold sm:block">
                Wishlist
              </span>
            </button>

            {/* BAG */}
            <button
              type="button"
              onClick={handleBagClick}
              aria-label="Shopping bag"
              className="relative flex flex-col items-center gap-1 text-[#282C3F] transition hover:text-[#FF3F6C] dark:text-gray-200"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-5 w-5"
              >
                <path d="M5 8h14l1 13H4L5 8Z" />
                <path d="M9 9V6a3 3 0 0 1 6 0v3" />
              </svg>

              {bagCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3F6C] px-1 text-[9px] font-bold text-white">
                  {bagCount}
                </span>
              )}

              <span className="hidden text-[11px] font-bold sm:block">
                Bag
              </span>
            </button>

            {/* MOBILE MENU */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
              className="text-[#282C3F] dark:text-white xl:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-6 w-6"
              >
                {mobileOpen ? (
                  <path d="m6 6 12 12M18 6 6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>

          </div>
        </div>

        {/* DESKTOP MEGA MENU */}
        {activeMenu && megaMenu[activeMenu] && (
          <div
            onMouseEnter={() => setActiveMenu(activeMenu)}
            className="absolute left-0 top-full hidden w-full border-t border-[#EAEAEA] bg-white shadow-xl xl:block dark:border-[#1F2937] dark:bg-[#111827]"
          >
            <div className="mx-auto grid max-w-[1250px] grid-cols-4 gap-8 px-10 py-8">

              {megaMenu[activeMenu].map((column) => (
                <div key={column.title}>
                  <h3 className="mb-4 text-xs font-extrabold uppercase tracking-wide text-[#FF3F6C]">
                    {column.title}
                  </h3>

                  <div className="flex flex-col items-start gap-3">
                    {column.items.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleSearch(item)}
                        className="text-left text-[13px] text-gray-600 transition hover:translate-x-1 hover:text-[#FF3F6C] dark:text-gray-300"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

            </div>

            <div className="border-t border-[#EAEAEA] bg-[#F5F5F5] px-8 py-3 text-center dark:border-[#1F2937] dark:bg-[#0B1220]">
              <button
                type="button"
                onClick={() =>
                  handleNavigation({
                    category: activeMenu,
                  })
                }
                className="text-xs font-extrabold tracking-wide text-[#FF3F6C] hover:underline"
              >
                EXPLORE ALL {activeMenu.toUpperCase()} PRODUCTS →
              </button>
            </div>
          </div>
        )}

        {/* MOBILE SEARCH */}
        <div className="px-4 pb-3 lg:hidden">
          <div className="flex items-center rounded-md bg-[#F5F5F5] px-3 py-2.5 dark:bg-[#0B1220]">

            <span className="mr-2 text-gray-500">⌕</span>

            <input
              type="search"
              value={q}
              onChange={(e) => setQ?.(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search products and brands"
              className="w-full bg-transparent text-xs text-[#282C3F] outline-none placeholder:text-gray-500 dark:text-white"
            />

          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        {mobileOpen && (
          <nav className="border-t border-[#EAEAEA] bg-white px-4 py-3 xl:hidden dark:border-[#1F2937] dark:bg-[#111827]">

            {navigation.map((item) => {
              const columns = megaMenu[item.category] || [];
              const isExpanded =
                mobileCategory === item.category;

              return (
                <div
                  key={item.label}
                  className="border-b border-[#EAEAEA] dark:border-[#1F2937]"
                >
                  <div className="flex items-center justify-between">

                    <button
                      type="button"
                      onClick={() => handleNavigation(item)}
                      className={`py-3 text-left text-sm font-bold ${cat === item.category &&
                          !SECTION_ROUTES[item.category]
                          ? "text-[#FF3F6C]"
                          : "text-[#282C3F] dark:text-gray-200"
                        }`}
                    >
                      {item.label}
                    </button>

                    {columns.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMobileCategory(
                            isExpanded ? null : item.category
                          )
                        }
                        aria-label={`Expand ${item.label} menu`}
                        aria-expanded={isExpanded}
                        className="px-3 py-2 text-gray-500"
                      >
                        {isExpanded ? "−" : "+"}
                      </button>
                    )}

                  </div>

                  {isExpanded && (
                    <div className="grid grid-cols-2 gap-5 pb-5">

                      {columns.map((column) => (
                        <div key={column.title}>

                          <h3 className="mb-2 text-xs font-bold text-[#FF3F6C]">
                            {column.title}
                          </h3>

                          <div className="flex flex-col items-start gap-2">
                            {column.items.map((itemName) => (
                              <button
                                key={itemName}
                                type="button"
                                onClick={() =>
                                  handleSearch(itemName)
                                }
                                className="text-left text-xs text-gray-600 dark:text-gray-300"
                              >
                                {itemName}
                              </button>
                            ))}
                          </div>

                        </div>
                      ))}

                    </div>
                  )}

                </div>
              );
            })}

          </nav>
        )}

      </header>
    </>
  );
}
