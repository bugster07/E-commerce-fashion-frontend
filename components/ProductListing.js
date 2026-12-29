"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PRODUCTS, CATS } from "../lib/data";
import { apiRequest } from "../lib/api";

// Off by default: turn on only after detail, cart and wishlist use the API.
const LIVE = process.env.NEXT_PUBLIC_LIVE_CATALOG === "true";

async function fetchCatalog() {
  const all = [];
  for (let page = 1; page <= 10; page += 1) {
    const data = await apiRequest(
      `catalog/marketplace/products/?currency=INR&page=${page}&page_size=50`,
      { authenticated: false }
    );
    all.push(...data.results);
    if (!data.results.length || all.length >= data.total_count) break;
  }
  return all.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand_name,
    cat: p.category_name,
    price: Number(p.price_summary?.min_price || 0),
    image: p.primary_image_url,
  }));
}
import Navbar from "./Navbar";
import Footer from "./Footer";

const inr = (value = 0) =>
  "₹" + Number(value).toLocaleString("en-IN");

const getDiscount = (product) => {
  if (!product.mrp || product.mrp <= product.price) return 0;

  return Math.round(
    ((product.mrp - product.price) / product.mrp) * 100
  );
};

const RECENT_SEARCH_KEY = "styla_recent_searches";

function ProductCard({ product, wish, onWish, onAdd }) {
  const discount = getDiscount(product);

  return (
    <article className="group min-w-0">
      <div
        className={`relative aspect-[3/4] overflow-hidden rounded-lg bg-gradient-to-br ${
          product.g || "from-gray-100 to-gray-200"
        }`}
      >
        <Link
          href={`/product/${product.id}`}
          className="absolute inset-0"
        >
          <div className="flex h-full items-center justify-center text-6xl">
            {product.e || "🛍️"}
          </div>

          {product.image && (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          )}
        </Link>

        {discount > 0 && (
          <span className="absolute bottom-3 left-2 rounded bg-white px-2 py-1 text-[10px] font-bold text-rose-600 shadow">
            {discount}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={() => onWish(product.id)}
          aria-label={
            wish.includes(product.id)
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl shadow transition hover:scale-110"
        >
          {wish.includes(product.id) ? (
            <span className="text-rose-500">♥</span>
          ) : (
            <span className="text-gray-500">♡</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => onAdd(product.id)}
          className="absolute bottom-0 left-0 right-0 translate-y-full bg-white/95 py-3 text-xs font-bold text-[#282C3F] transition group-hover:translate-y-0 hover:text-rose-600 max-sm:translate-y-0"
        >
          ADD TO BAG
        </button>
      </div>

      <div className="pt-3">
        <p className="truncate text-sm font-bold text-[#282C3F] dark:text-white">
          {product.brand}
        </p>

        <Link
          href={`/product/${product.id}`}
          className="mt-1 block truncate text-xs text-gray-500 hover:text-rose-600 dark:text-gray-400"
        >
          {product.name}
        </Link>

        {product.rating != null && (
          <p className="mt-2 text-xs font-semibold text-[#282C3F] dark:text-gray-300">
            ★ {product.rating}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-[#282C3F] dark:text-white">
            {inr(product.price)}
          </span>

          {product.mrp > product.price && (
            <s className="text-xs text-gray-400">
              {inr(product.mrp)}
            </s>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ProductListing() {
  const router = useRouter();
  const searchContainerRef = useRef(null);

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recommended");

  const [selectedBrands, setSelectedBrands] = useState([]);
  const [maxPrice, setMaxPrice] = useState(0);

  const [wish, setWish] = useState([]);
  const [bag, setBag] = useState({});
  const [isDark, setIsDark] = useState(false);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [message, setMessage] = useState("");

  // SEARCH DISCOVERY STATES
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [searchHistoryLoaded, setSearchHistoryLoaded] = useState(false);

  const [products, setProducts] = useState(LIVE ? [] : PRODUCTS);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(LIVE);
  const categories = LIVE
    ? ["All", ...new Set(products.map((p) => p.cat).filter(Boolean))]
    : CATS;

  useEffect(() => {
    if (!LIVE) return;
    fetchCatalog()
      .then(setProducts)
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const maximumAvailablePrice = Math.max(
    0,
    ...products.map((product) => Number(product.price) || 0)
  );

  // LOAD SAVED DATA
  useEffect(() => {
    try {
      const savedWish = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );

      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const savedTheme =
        localStorage.getItem("styla_dark") === "1";

      const savedSearches = JSON.parse(
        localStorage.getItem(RECENT_SEARCH_KEY) || "[]"
      );

      setWish(Array.isArray(savedWish) ? savedWish : []);

      setBag(
        savedBag &&
          typeof savedBag === "object" &&
          !Array.isArray(savedBag)
          ? savedBag
          : {}
      );

      setIsDark(savedTheme);

      setRecentSearches(
        Array.isArray(savedSearches)
          ? savedSearches.filter((item) => typeof item === "string")
          : []
      );

      document.documentElement.classList.toggle(
        "dark",
        savedTheme
      );
    } catch (error) {
      console.error("Unable to load store data:", error);
    } finally {
      setMaxPrice(maximumAvailablePrice);
      setSearchHistoryLoaded(true);
    }
  }, [maximumAvailablePrice]);

  // CLOSE SEARCH SUGGESTIONS WHEN CLICKING OUTSIDE
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setSearchFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // DYNAMIC BRANDS
  const brands = useMemo(
    () =>
      [
        ...new Set(
          products.map((product) => product.brand).filter(Boolean)
        ),
      ].sort(),
    [products]
  );

  // SEARCH SUGGESTIONS
  const searchSuggestions = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return [];

    return products.filter((product) =>
      `${product.name || ""} ${product.brand || ""} ${product.cat || ""}`
        .toLowerCase()
        .includes(term)
    ).slice(0, 6);
  }, [search, products]);

  // POPULAR SEARCHES
  const popularSearches = useMemo(() => {
    return brands.slice(0, 6);
  }, [brands]);

  // SAVE SEARCH HISTORY
  const saveRecentSearch = (value) => {
    const term = value.trim();

    if (!term || !searchHistoryLoaded) return;

    const updated = [
      term,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== term.toLowerCase()
      ),
    ].slice(0, 6);

    setRecentSearches(updated);

    localStorage.setItem(
      RECENT_SEARCH_KEY,
      JSON.stringify(updated)
    );
  };

  // APPLY SEARCH
  const applySearch = (value) => {
    const term = value.trim();

    setSearch(term);
    saveRecentSearch(term);
    setSearchFocused(false);
  };

  // CLEAR SEARCH HISTORY
  const clearRecentSearches = () => {
    setRecentSearches([]);

    localStorage.setItem(
      RECENT_SEARCH_KEY,
      JSON.stringify([])
    );
  };

  // FILTER AND SORT PRODUCTS
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        category === "All" || product.cat === category;

      const searchText = search.trim().toLowerCase();

      const matchesSearch = (
        `${product.name || ""} ${product.brand || ""} ${product.cat || ""}`
      )
        .toLowerCase()
        .includes(searchText);

      const matchesBrand =
        selectedBrands.length === 0 ||
        selectedBrands.includes(product.brand);

      const matchesPrice =
        Number(product.price) <= maxPrice;

      return (
        matchesCategory &&
        matchesSearch &&
        matchesBrand &&
        matchesPrice
      );
    });

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result.sort(
        (a, b) => (b.rating || 0) - (a.rating || 0)
      );
    } else if (sort === "discount") {
      result.sort(
        (a, b) => getDiscount(b) - getDiscount(a)
      );
    }

    return result;
  }, [category, search, selectedBrands, maxPrice, sort, products]);

  // WISHLIST
  const toggleWish = (id) => {
    // Cart and wishlist still use demo IDs.
    if (LIVE) {
      setMessage("This action is not available yet.");
      return;
    }
    setWish((current) => {
      const updated = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];

      localStorage.setItem(
        "styla_wish",
        JSON.stringify(updated)
      );

      return updated;
    });
  };

  // ADD TO BAG
  const addToBag = (id) => {
    // Cart and wishlist still use demo IDs.
    if (LIVE) {
      setMessage("This action is not available yet.");
      return;
    }
    setBag((current) => {
      const updated = {
        ...current,
        [id]: (Number(current[id]) || 0) + 1,
      };

      localStorage.setItem(
        "styla_bag",
        JSON.stringify(updated)
      );

      return updated;
    });

    setMessage("Product added to your bag!");

    window.setTimeout(() => {
      setMessage("");
    }, 2500);
  };

  // THEME
  const toggleTheme = () => {
    setIsDark((current) => {
      const updated = !current;

      document.documentElement.classList.toggle(
        "dark",
        updated
      );

      localStorage.setItem(
        "styla_dark",
        updated ? "1" : "0"
      );

      return updated;
    });
  };

  // CATEGORY FROM NAVBAR
  const handleCategory = (value) => {
    setCategory(value);
    setMobileFiltersOpen(false);
  };

  // BRAND FILTER
  const toggleBrand = (brand) => {
    setSelectedBrands((current) =>
      current.includes(brand)
        ? current.filter((item) => item !== brand)
        : [...current, brand]
    );
  };

  // RESET FILTERS
  const clearFilters = () => {
    setCategory("All");
    setSearch("");
    setSelectedBrands([]);
    setMaxPrice(maximumAvailablePrice);
    setSort("recommended");
  };

  // BAG COUNT
  const bagCount = Object.values(bag).reduce(
    (total, quantity) => total + (Number(quantity) || 0),
    0
  );

  // FILTER CONTENT
  const FilterContent = () => (
    <div className="space-y-7">
      {/* CATEGORY */}
      <div>
        <h3 className="mb-4 text-sm font-bold uppercase text-[#282C3F] dark:text-white">
          Categories
        </h3>

        <div className="space-y-3">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategory(cat)}
              className={`block w-full text-left text-sm transition ${
                category === cat
                  ? "font-bold text-[#FF3F6C]"
                  : "text-gray-600 hover:text-rose-500 dark:text-gray-300"
              }`}
            >
              {category === cat ? "● " : "○ "}
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700" />

      {/* PRICE */}
      <div>
        <h3 className="mb-4 text-sm font-bold uppercase text-[#282C3F] dark:text-white">
          Price
        </h3>

        <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
          Up to {inr(maxPrice)}
        </p>

        <input
          type="range"
          min="0"
          max={maximumAvailablePrice || 1}
          step="100"
          value={Math.min(maxPrice, maximumAvailablePrice)}
          onChange={(event) =>
            setMaxPrice(Number(event.target.value))
          }
          className="w-full accent-[#FF3F6C]"
          aria-label="Maximum product price"
        />

        <div className="mt-2 flex justify-between text-xs text-gray-400">
          <span>₹0</span>
          <span>{inr(maximumAvailablePrice)}</span>
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700" />

      {/* BRAND */}
      <div>
        <h3 className="mb-4 text-sm font-bold uppercase text-[#282C3F] dark:text-white">
          Brands
        </h3>

        <div className="max-h-64 space-y-3 overflow-y-auto">
          {brands.map((brand) => (
            <label
              key={brand}
              className="flex cursor-pointer items-center gap-3 text-sm text-gray-600 dark:text-gray-300"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="h-4 w-4 accent-[#FF3F6C]"
              />
              {brand}
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="w-full rounded-lg border border-[#FF3F6C] py-3 text-sm font-bold text-[#FF3F6C] transition hover:bg-rose-50 dark:hover:bg-rose-950"
      >
        CLEAR ALL FILTERS
      </button>
    </div>
  );

  return (
    <>
      <Navbar
        cat={category}
        setCat={handleCategory}
        q={search}
        setQ={setSearch}
        wishCount={wish.length}
        bagCount={bagCount}
        onBagClick={() => router.push("/cart")}
        onThemeToggle={toggleTheme}
        isDark={isDark}
      />

      <main className="min-h-screen bg-white px-4 py-8 dark:bg-gray-950 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1500px]">

          {/* PAGE HEADER */}
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF3F6C]">
              STYLA COLLECTION
            </p>

            <h1 className="mt-2 text-2xl font-bold text-[#282C3F] dark:text-white sm:text-3xl">
              {category === "All" ? "All Products" : category}
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Discover styles that match your personality.
            </p>
          </div>

          {/* SEARCH AND TOOLBAR */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-5 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <p className="text-sm font-semibold text-[#282C3F] dark:text-white">
                {filteredProducts.length} Products
              </p>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-[#282C3F] dark:border-gray-700 dark:text-white lg:hidden"
              >
                ☰ Filters
              </button>
            </div>

            <div className="flex flex-1 items-center justify-end gap-3">
              {/* SEARCH DISCOVERY */}
              <div
                ref={searchContainerRef}
                className="relative w-full max-w-xs"
              >
                <div className="flex items-center rounded-lg border border-gray-300 bg-white px-3 focus-within:border-[#FF3F6C] dark:border-gray-700 dark:bg-gray-900">
                  <span className="text-gray-400">⌕</span>

                  <input
                    type="search"
                    value={search}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        applySearch(search);
                      }

                      if (event.key === "Escape") {
                        setSearchFocused(false);
                      }
                    }}
                    placeholder="Search products, brands..."
                    aria-label="Search products"
                    aria-expanded={searchFocused}
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-[#282C3F] outline-none dark:text-white"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setSearchFocused(true);
                      }}
                      aria-label="Clear search"
                      className="text-lg text-gray-400 hover:text-[#FF3F6C]"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* SEARCH DROPDOWN */}
                {searchFocused && (
                  <div className="absolute left-0 right-0 top-full z-[90] mt-2 max-h-[420px] overflow-y-auto rounded-xl border border-gray-200 bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-gray-900">

                    {search.trim() ? (
                      <>
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                            Matching Products
                          </p>

                          <span className="text-xs text-gray-400">
                            {searchSuggestions.length} results
                          </span>
                        </div>

                        {searchSuggestions.length > 0 ? (
                          <div className="space-y-2">
                            {searchSuggestions.map((product) => (
                              <button
                                key={product.id}
                                type="button"
                                onClick={() =>
                                  applySearch(product.name)
                                }
                                className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-gray-100 dark:hover:bg-gray-800"
                              >
                                <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-gray-100 text-xl dark:bg-gray-800">
                                  {product.image ? (
                                    <img
                                      src={product.image}
                                      alt=""
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    product.e || "🛍️"
                                  )}
                                </span>

                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-semibold text-[#282C3F] dark:text-white">
                                    {product.name}
                                  </span>

                                  <span className="block truncate text-xs text-gray-400">
                                    {product.brand} · {inr(product.price)}
                                  </span>
                                </span>

                                <span className="text-gray-400">→</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="py-5 text-center text-sm text-gray-500">
                            No matching products found.
                          </p>
                        )}

                        <button
                          type="button"
                          onClick={() => applySearch(search)}
                          className="mt-3 w-full rounded-lg bg-[#FF3F6C] py-2.5 text-xs font-bold text-white transition hover:bg-[#ed315d]"
                        >
                          VIEW ALL SEARCH RESULTS
                        </button>
                      </>
                    ) : (
                      <>
                        {/* RECENT SEARCHES */}
                        {recentSearches.length > 0 && (
                          <div className="mb-5">
                            <div className="mb-3 flex items-center justify-between">
                              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Recent Searches
                              </p>

                              <button
                                type="button"
                                onClick={clearRecentSearches}
                                className="text-xs font-semibold text-[#FF3F6C]"
                              >
                                Clear All
                              </button>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              {recentSearches.map((item) => (
                                <button
                                  key={item}
                                  type="button"
                                  onClick={() => applySearch(item)}
                                  className="rounded-full bg-gray-100 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-rose-50 hover:text-[#FF3F6C] dark:bg-gray-800 dark:text-gray-300"
                                >
                                  ↺ {item}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* POPULAR SEARCHES */}
                        <div>
                          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                            Popular Brands
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {popularSearches.length > 0 ? (
                              popularSearches.map((item) => (
                                <button
                                  key={item}
                                  type="button"
                                  onClick={() => applySearch(item)}
                                  className="rounded-full border border-gray-200 px-3 py-2 text-xs font-semibold text-[#282C3F] transition hover:border-[#FF3F6C] hover:text-[#FF3F6C] dark:border-gray-700 dark:text-gray-200"
                                >
                                  {item}
                                </button>
                              ))
                            ) : (
                              <p className="text-sm text-gray-400">
                                No popular searches available.
                              </p>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* SORT */}
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort products"
                className="max-w-[170px] rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#282C3F] outline-none focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                <option value="recommended">Recommended</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </div>
          </div>

          {/* ACTIVE FILTERS */}
          {(search || selectedBrands.length > 0 || category !== "All") && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {search && (
                <span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-[#FF3F6C] dark:bg-rose-950">
                  Search: {search}
                </span>
              )}

              {selectedBrands.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => toggleBrand(brand)}
                  className="rounded-full bg-gray-100 px-3 py-1.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                >
                  {brand} ×
                </button>
              ))}

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-[#FF3F6C] hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* PRODUCT LAYOUT */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[230px_1fr]">

            {/* DESKTOP FILTER SIDEBAR */}
            <aside className="hidden lg:block">
              <div className="sticky top-24">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-bold text-[#282C3F] dark:text-white">
                    FILTERS
                  </h2>

                  <span className="text-xs text-gray-400">
                    Refine results
                  </span>
                </div>

                <FilterContent />
              </div>
            </aside>

            {/* PRODUCT GRID */}
            <section>
              {loading || loadError ? (
                <p className="py-24 text-center text-sm text-gray-500 dark:text-gray-400">
                  {loadError || "Loading products..."}
                </p>
              ) : filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 xl:grid-cols-4 xl:gap-x-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      wish={wish}
                      onWish={toggleWish}
                      onAdd={addToBag}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                  <span className="text-6xl">🔍</span>

                  <h2 className="mt-5 text-xl font-bold text-[#282C3F] dark:text-white">
                    No Products Found
                  </h2>

                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    Try changing your search or filters.
                  </p>

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-lg bg-[#FF3F6C] px-6 py-3 text-sm font-bold text-white"
                  >
                    CLEAR FILTERS
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* MOBILE FILTER DRAWER */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-black/50"
          />

          <aside className="absolute bottom-0 right-0 top-0 w-[85%] max-w-sm overflow-y-auto bg-white p-5 dark:bg-gray-900">
            <div className="mb-7 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#282C3F] dark:text-white">
                Filters
              </h2>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="text-2xl text-[#282C3F] dark:text-white"
              >
                ×
              </button>
            </div>

            <FilterContent />

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-lg bg-[#FF3F6C] py-3 font-bold text-white"
            >
              SHOW {filteredProducts.length} PRODUCTS
            </button>
          </aside>
        </div>
      )}

      {/* ADD TO BAG MESSAGE */}
      {message && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[120] -translate-x-1/2 rounded-lg bg-[#282C3F] px-6 py-3 text-sm font-semibold text-white shadow-xl"
        >
          ✓ {message}
        </div>
      )}

      <Footer />
    </>
  );
}