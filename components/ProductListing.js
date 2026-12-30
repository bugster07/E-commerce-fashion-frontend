
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PRODUCTS, CATS } from "../lib/data";
import { apiRequest } from "../lib/api";
import Navbar from "./Navbar";
import Footer from "./Footer";

const LIVE = process.env.NEXT_PUBLIC_LIVE_CATALOG === "true";
const RECENT_SEARCH_KEY = "styla_recent_searches";

const inr = (value = 0) =>
  "₹" + Number(value || 0).toLocaleString("en-IN");

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.items)) return response.items;
  return [];
};

const getImage = (product) => {
  const image =
    product?.primary_image_url ||
    product?.image ||
    product?.thumbnail ||
    product?.images?.[0]?.image ||
    product?.images?.[0]?.url;

  return typeof image === "string" ? image : "";
};

const normalizeProduct = (product) => {
  const priceSummary = product.price_summary || {};

  return {
    id: product.id,
    name: product.name || product.title || "Product",
    brand:
      product.brand_name ||
      product.brand?.name ||
      product.brand ||
      "STYLA",
    cat:
      product.category_name ||
      product.category?.name ||
      product.category ||
      "Fashion",
    price: Number(
      priceSummary.min_price ??
      product.sale_price ??
      product.price ??
      0
    ),
    mrp: Number(
      priceSummary.max_mrp ??
      product.mrp ??
      product.compare_at_price ??
      0
    ),
    image: getImage(product),
    rating: product.rating ?? product.average_rating ?? null,
    raw: product,
  };
};

const getDiscount = (product) => {
  if (!product.mrp || product.mrp <= product.price) return 0;

  return Math.round(
    ((product.mrp - product.price) / product.mrp) * 100
  );
};

async function fetchCatalog() {
  const all = [];
  let totalCount = Infinity;

  for (let page = 1; page <= 20; page += 1) {
    const data = await apiRequest(
      `catalog/marketplace/products/?currency=INR&page=${page}&page_size=50`,
      { authenticated: false }
    );

    const results = getList(data);
    all.push(...results);

    totalCount = Number(
      data?.total_count ??
      data?.count ??
      totalCount
    );

    if (!results.length || all.length >= totalCount) break;
  }

  return all.map(normalizeProduct);
};

function ProductCard({ product, wish, onWish, onAdd, adding }) {
  const discount = getDiscount(product);
  const isWishlisted = wish.includes(product.id);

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
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl shadow transition hover:scale-110"
        >
          {isWishlisted ? (
            <span className="text-rose-500">♥</span>
          ) : (
            <span className="text-gray-500">♡</span>
          )}
        </button>

        <button
          type="button"
          disabled={adding}
          onClick={() => onAdd(product.id)}
          className="absolute bottom-0 left-0 right-0 translate-y-full bg-white/95 py-3 text-xs font-bold text-[#282C3F] transition group-hover:translate-y-0 hover:text-rose-600 disabled:opacity-50 max-sm:translate-y-0"
        >
          {adding ? "ADDING..." : "ADD TO BAG"}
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
  const [bagCount, setBagCount] = useState(0);
  const [isDark, setIsDark] = useState(false);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [addingProductId, setAddingProductId] = useState(null);

  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [searchHistoryLoaded, setSearchHistoryLoaded] = useState(false);

  const [products, setProducts] = useState(LIVE ? [] : PRODUCTS);
  const [loading, setLoading] = useState(LIVE);
  const [loadError, setLoadError] = useState("");

  const categories = useMemo(
    () =>
      LIVE
        ? ["All", ...new Set(products.map((p) => p.cat).filter(Boolean))]
        : CATS,
    [products]
  );

  const maximumAvailablePrice = useMemo(
    () =>
      Math.max(
        0,
        ...products.map((product) => Number(product.price) || 0)
      ),
    [products]
  );

  // ---------------------------------------------
  // FETCH LIVE CATALOG
  // ---------------------------------------------

  useEffect(() => {
    if (!LIVE) return;

    let active = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const result = await fetchCatalog();

        if (active) {
          setProducts(result);
          setMaxPrice(
            Math.max(0, ...result.map((item) => item.price || 0))
          );
        }
      } catch (error) {
        console.error("Catalog fetch error:", error);

        if (active) {
          setLoadError(
            error.message || "Unable to load products."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  // ---------------------------------------------
  // FETCH WISHLIST AND CART
  // ---------------------------------------------

  const fetchSavedData = useCallback(async () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("styla_access_token")
        : null;

    if (!token) {
      setWish([]);
      return;
    }

    try {
      const [wishlistResponse, cartResponse] = await Promise.all([
        apiRequest("wishlist/", { authenticated: true }),
        apiRequest("cart/", { authenticated: true }),
      ]);

      const wishlistItems = getList(wishlistResponse);

      setWish(
        wishlistItems
          .map((item) => item.product?.id || item.product_id || item.product)
          .filter(Boolean)
      );

      const cartItems = getList(cartResponse);

      const count = cartItems.reduce(
        (total, item) =>
          total + Number(item.quantity || 0),
        0
      );

      setBagCount(
        Number(
          cartResponse?.item_count ??
          cartResponse?.total_items ??
          count
        )
      );
    } catch (error) {
      console.error("Unable to load cart/wishlist:", error);
    }
  }, []);

  useEffect(() => {
    fetchSavedData();
  }, [fetchSavedData]);

  // ---------------------------------------------
  // LOAD THEME AND SEARCH HISTORY
  // ---------------------------------------------

  useEffect(() => {
    try {
      const savedTheme =
        localStorage.getItem("styla_dark") === "1";

      const savedSearches = JSON.parse(
        localStorage.getItem(RECENT_SEARCH_KEY) || "[]"
      );

      setIsDark(savedTheme);

      setRecentSearches(
        Array.isArray(savedSearches)
          ? savedSearches.filter(
              (item) => typeof item === "string"
            )
          : []
      );

      document.documentElement.classList.toggle(
        "dark",
        savedTheme
      );
    } catch (error) {
      console.error("Unable to load store preferences:", error);
    } finally {
      setSearchHistoryLoaded(true);
    }
  }, []);

  // ---------------------------------------------
  // CLOSE SEARCH DROPDOWN ON OUTSIDE CLICK
  // ---------------------------------------------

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
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // ---------------------------------------------
  // DYNAMIC BRANDS
  // ---------------------------------------------

  const brands = useMemo(
    () =>
      [
        ...new Set(
          products.map((product) => product.brand).filter(Boolean)
        ),
      ].sort(),
    [products]
  );

  // ---------------------------------------------
  // SEARCH SUGGESTIONS
  // ---------------------------------------------

  const searchSuggestions = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return [];

    return products
      .filter((product) =>
        `${product.name || ""} ${product.brand || ""} ${product.cat || ""}`
          .toLowerCase()
          .includes(term)
      )
      .slice(0, 6);
  }, [search, products]);

  const popularSearches = useMemo(
    () => brands.slice(0, 6),
    [brands]
  );

  // ---------------------------------------------
  // SEARCH HISTORY
  // ---------------------------------------------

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

  const applySearch = (value) => {
    const term = value.trim();

    setSearch(term);
    saveRecentSearch(term);
    setSearchFocused(false);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);

    localStorage.setItem(
      RECENT_SEARCH_KEY,
      JSON.stringify([])
    );
  };

  // ---------------------------------------------
  // FILTER AND SORT PRODUCTS
  // ---------------------------------------------

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        category === "All" || product.cat === category;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        `${product.name || ""} ${product.brand || ""} ${product.cat || ""}`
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

  // ---------------------------------------------
  // WISHLIST API
  // ---------------------------------------------

  const toggleWish = async (id) => {
    const token = localStorage.getItem("styla_access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    const isWishlisted = wish.includes(id);

    try {
      if (isWishlisted) {
        const response = await apiRequest("wishlist/", {
          authenticated: true,
        });

        const items = getList(response);

        const existingItem = items.find(
          (item) =>
            (item.product?.id || item.product_id || item.product) === id
        );

        if (!existingItem?.id) {
          throw new Error("Wishlist item could not be found.");
        }

        await apiRequest(
          `wishlist/items/${existingItem.id}/`,
          {
            method: "DELETE",
            authenticated: true,
          }
        );

        setWish((current) =>
          current.filter((item) => item !== id)
        );

        setMessage("Removed from wishlist.");
      } else {
        await apiRequest("wishlist/items/", {
          method: "POST",
          authenticated: true,
          body: {
            product: id,
          },
        });

        setWish((current) =>
          current.includes(id) ? current : [...current, id]
        );

        setMessage("Added to wishlist!");
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      setMessage(error.message || "Wishlist update failed.");
    }
  };

  // ---------------------------------------------
  // ADD TO CART API
  // ---------------------------------------------

  const addToBag = async (id) => {
    const token = localStorage.getItem("styla_access_token");

    if (!token) {
      router.push("/login");
      return;
    }

    const product = products.find((item) => item.id === id);

    if (!product) return;

    try {
      setAddingProductId(id);

      await apiRequest("cart/items/", {
        method: "POST",
        authenticated: true,
        body: {
          product: id,
          quantity: 1,
        },
      });

      await fetchSavedData();

      setMessage("Product added to your bag!");
    } catch (error) {
      console.error("Add to cart error:", error);
      setMessage(error.message || "Unable to add product to bag.");
    } finally {
      setAddingProductId(null);
    }
  };

  // ---------------------------------------------
  // THEME
  // ---------------------------------------------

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

  // ---------------------------------------------
  // FILTER HANDLERS
  // ---------------------------------------------

  const handleCategory = (value) => {
    setCategory(value);
    setMobileFiltersOpen(false);
  };

  const toggleBrand = (brand) => {
    setSelectedBrands((current) =>
      current.includes(brand)
        ? current.filter((item) => item !== brand)
        : [...current, brand]
    );
  };

  const clearFilters = () => {
    setCategory("All");
    setSearch("");
    setSelectedBrands([]);
    setMaxPrice(maximumAvailablePrice);
    setSort("recommended");
  };

  // ---------------------------------------------
  // FILTER CONTENT
  // ---------------------------------------------

  const FilterContent = () => (
    <div className="space-y-7">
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

  // ---------------------------------------------
  // BAG COUNT
  // ---------------------------------------------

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
                      adding={addingProductId === product.id}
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

      {/* MESSAGE */}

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
