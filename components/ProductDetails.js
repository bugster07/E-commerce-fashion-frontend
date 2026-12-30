
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { apiRequest } from "../lib/api";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ProductReviews from "./ProductReviews";

const inr = (amount = 0) =>
  "₹" + Number(amount || 0).toLocaleString("en-IN");

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.items)) return response.items;
  return [];
};

const getImageUrl = (image) => {
  if (!image) return "";
  if (typeof image === "string") return image;
  return image.image || image.url || image.image_url || "";
};

const getProductImage = (product) => {
  const images = product?.images || product?.gallery_images || [];
  const primary = images.find((image) => image.is_primary);

  return (
    getImageUrl(primary) ||
    getImageUrl(product?.primary_image) ||
    getImageUrl(product?.image) ||
    getImageUrl(images[0])
  );
};

const getPrice = (product) => {
  const pricing = product?.pricing || product?.price_details || {};

  return Number(
    pricing.final_price ??
    pricing.sale_price ??
    pricing.price ??
    product?.final_price ??
    product?.price ??
    0
  );
};

const getMrp = (product) => {
  const pricing = product?.pricing || product?.price_details || {};

  return Number(
    pricing.mrp ??
    pricing.compare_at_price ??
    product?.mrp ??
    product?.price ??
    getPrice(product)
  );
};

const getVariantLabel = (variant) => {
  if (!variant) return "";

  if (typeof variant === "string") return variant;

  return (
    variant.name ||
    variant.title ||
    [
      variant.color?.name || variant.color,
      variant.size?.name || variant.size,
    ]
      .filter(Boolean)
      .join(" / ")
  );
};

const getDeliveryDateRange = (minDays, maxDays) => {
  const getDate = (days) => {
    const date = new Date();
    date.setDate(date.getDate() + days);

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  return `${getDate(minDays)} - ${getDate(maxDays)}`;
};

const getProductType = (product) => {
  const category =
    product?.category?.name ||
    product?.category_name ||
    product?.category ||
    "";

  const name = String(product?.name || "").toLowerCase();
  const cat = String(category).toLowerCase();

  if (/t-shirt|t shirt|tee|hoodie/.test(name)) return "tshirt";
  if (/shirt|oxford|flannel/.test(name)) return "shirt";
  if (/dress|gown/.test(name)) return "dress";
  if (/jeans|trouser|pants|jogger|shorts|cargo/.test(name)) return "bottoms";
  if (/kurta|kurti/.test(name)) return "ethnicwear";
  if (/sneaker|shoe|sandal|heel|boot|loafer/.test(name)) return "footwear";
  if (/bag|backpack|tote/.test(name)) return "bag";
  if (/watch|sunglasses|scarf|belt|cap|necklace|earring/.test(name)) {
    return "accessories";
  }

  return cat || "other";
};

export default function ProductDetails({ product: initialProduct }) {
  const router = useRouter();
  const params = useParams();

  const productId = initialProduct?.id || params?.id;

  const [product, setProduct] = useState(initialProduct || null);
  const [similarProducts, setSimilarProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [wish, setWish] = useState([]);
  const [wishItemIds, setWishItemIds] = useState({});

  const [isDark, setIsDark] = useState(false);
  const [message, setMessage] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [showAllOffers, setShowAllOffers] = useState(false);

  const [savedAddress, setSavedAddress] = useState(null);
  const [deliveryMode, setDeliveryMode] = useState("normal");

  const [selectedImage, setSelectedImage] = useState("");
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [bagCount, setBagCount] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);

  const PRODUCT_COUPONS = [
    { code: "STYLE50", title: "FLAT 50% OFF", detail: "On fashion styles" },
    { code: "EXTRA20", title: "EXTRA 20% OFF", detail: "On selected collections" },
    { code: "SAVE300", title: "FLAT ₹300 OFF", detail: "On orders above ₹1,999" },
    { code: "FASHION40", title: "UP TO 40% OFF", detail: "On fashion picks" },
    { code: "BUY2GET1", title: "BUY 2 GET 1", detail: "Buy 2 items, get the cheapest free" },
    { code: "SAVE500", title: "FLAT ₹500 OFF", detail: "On orders above ₹2,999" },
  ];

  const accessToken =
    typeof window !== "undefined"
      ? localStorage.getItem("styla_access_token")
      : null;

  // ---------------------------------------------
  // FETCH PRODUCT DETAILS
  // ---------------------------------------------

  const fetchProduct = useCallback(async () => {
    if (!productId) {
      setPageError("Product ID is missing.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setPageError("");

    try {
      const response = await apiRequest(
        `catalog/products/${productId}/`,
        {
          method: "GET",
          authenticated: false,
        }
      );

      setProduct(response);
      setSelectedImage(getProductImage(response));
    } catch (error) {
      console.error("Product details error:", error);
      setPageError(error.message || "Unable to load product details.");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  // ---------------------------------------------
  // FETCH PRODUCT VARIANTS
  // ---------------------------------------------

  const fetchVariants = useCallback(async () => {
    if (!productId) return;

    try {
      const response = await apiRequest(
        `catalog/products/${productId}/variants/`,
        {
          method: "GET",
          authenticated: false,
        }
      );

      const variants = getList(response);

      setProduct((current) =>
        current ? { ...current, variants } : current
      );
    } catch (error) {
      console.error("Product variants error:", error);
    }
  }, [productId]);

  // ---------------------------------------------
  // FETCH WISHLIST
  // ---------------------------------------------

  const fetchWishlist = useCallback(async () => {
    if (!localStorage.getItem("styla_access_token")) {
      setWish([]);
      setWishItemIds({});
      return;
    }

    try {
      const response = await apiRequest("wishlist/", {
        method: "GET",
        authenticated: true,
      });

      const items = getList(response?.items || response);

      setWish(
        items.map((item) =>
          String(item.product?.id || item.product_id || item.product)
        )
      );

      const itemMap = {};

      items.forEach((item) => {
        const id = item.product?.id || item.product_id || item.product;
        if (id) itemMap[String(id)] = item.id;
      });

      setWishItemIds(itemMap);
    } catch (error) {
      console.error("Wishlist fetch error:", error);
    }
  }, []);

  // ---------------------------------------------
  // FETCH SIMILAR PRODUCTS
  // ---------------------------------------------

  const fetchSimilarProducts = useCallback(async (currentProduct) => {
    if (!currentProduct) return;

    try {
      const response = await apiRequest(
        "catalog/products/?page_size=20",
        {
          method: "GET",
          authenticated: false,
        }
      );

      const products = getList(response);

      const currentType = getProductType(currentProduct);

      const filtered = products
        .filter(
          (item) =>
            String(item.id) !== String(currentProduct.id) &&
            getProductType(item) === currentType
        )
        .sort((a, b) => {
          const sameBrandA =
            a.brand?.name === currentProduct.brand?.name ? 1 : 0;

          const sameBrandB =
            b.brand?.name === currentProduct.brand?.name ? 1 : 0;

          return sameBrandB - sameBrandA;
        })
        .slice(0, 4);

      setSimilarProducts(filtered);
    } catch (error) {
      console.error("Similar products error:", error);
      setSimilarProducts([]);
    }
  }, []);

  // ---------------------------------------------
  // INITIAL LOAD
  // ---------------------------------------------

  useEffect(() => {
    fetchProduct();
    fetchWishlist();

    const savedTheme =
      localStorage.getItem("styla_dark") === "1" ||
      localStorage.getItem("styla_dark") === "true";

    setIsDark(savedTheme);

    document.documentElement.classList.toggle("dark", savedTheme);

    const savedCoupon =
      localStorage.getItem("styla_applied_coupon") || "";

    if (PRODUCT_COUPONS.some((coupon) => coupon.code === savedCoupon)) {
      setAppliedCoupon(savedCoupon);
      setCouponInput(savedCoupon);
    }

    try {
      const savedMode = localStorage.getItem("styla_delivery_mode");

      if (savedMode === "normal" || savedMode === "express") {
        setDeliveryMode(savedMode);
      }

      const addresses = JSON.parse(
        localStorage.getItem("styla_addresses") || "[]"
      );

      if (Array.isArray(addresses) && addresses.length) {
        setSavedAddress(
          addresses.find((address) => address.isDefault) || addresses[0]
        );
      }
    } catch (error) {
      console.error("Saved address error:", error);
    }
  }, [fetchProduct, fetchWishlist]);

  useEffect(() => {
    if (!product?.id) return;

    fetchVariants();
    fetchSimilarProducts(product);

    setSelectedImage(getProductImage(product));

    try {
      const saved = JSON.parse(
        localStorage.getItem("styla_recently_viewed") || "[]"
      );

      const updated = [
        product.id,
        ...saved.filter((id) => String(id) !== String(product.id)),
      ].slice(0, 12);

      localStorage.setItem(
        "styla_recently_viewed",
        JSON.stringify(updated)
      );
    } catch (error) {
      console.error("Recently viewed error:", error);
    }
  }, [product?.id, fetchVariants, fetchSimilarProducts]);

  // ---------------------------------------------
  // PRODUCT DATA
  // ---------------------------------------------

  const galleryImages = useMemo(() => {
    const images = product?.images || product?.gallery_images || [];

    const urls = [
      getProductImage(product),
      ...images.map(getImageUrl),
    ];

    return [...new Set(urls.filter(Boolean))];
  }, [product]);

  const variants = useMemo(
    () => product?.variants || [],
    [product]
  );

  const colors = useMemo(() => {
    const unique = new Map();

    variants.forEach((variant) => {
      const color = variant.color;

      if (!color) return;

      const name =
        typeof color === "string"
          ? color
          : color.name || color.title;

      if (name) unique.set(name, color);
    });

    return [...unique.entries()].map(([name, value]) => ({
      name,
      value:
        typeof value === "string"
          ? value
          : value.hex_code || value.value || value.name,
    }));
  }, [variants]);

  const sizes = useMemo(() => {
    const unique = new Set();

    variants.forEach((variant) => {
      const size =
        typeof variant.size === "object"
          ? variant.size?.name
          : variant.size;

      if (size) unique.add(String(size));
    });

    return [...unique];
  }, [variants]);

  const needsSize =
    String(
      product?.category?.name ||
      product?.category_name ||
      product?.category ||
      ""
    ).toLowerCase() !== "accessories";

  const price = getPrice(product);
  const mrp = getMrp(product);

  const discount =
    mrp > price && mrp > 0
      ? Math.round(((mrp - price) / mrp) * 100)
      : 0;

  const stock = Number(
    selectedVariant?.stock ??
    selectedVariant?.available_stock ??
    product?.stock ??
    product?.available_stock ??
    0
  );

  // ---------------------------------------------
  // SELECT VARIANT
  // ---------------------------------------------

  useEffect(() => {
    if (!variants.length) {
      setSelectedVariant(null);
      return;
    }

    const matchingVariant = variants.find((variant) => {
      const color =
        typeof variant.color === "object"
          ? variant.color?.name
          : variant.color;

      const size =
        typeof variant.size === "object"
          ? variant.size?.name
          : variant.size;

      return (
        (!selectedColor || color === selectedColor) &&
        (!selectedSize || size === selectedSize)
      );
    });

    setSelectedVariant(matchingVariant || null);
  }, [variants, selectedColor, selectedSize]);

  // ---------------------------------------------
  // ADD TO CART API
  // ---------------------------------------------

  const addToBag = async () => {
    if (!product?.id) return;

    if (colors.length > 0 && !selectedColor) {
      setMessage("Please select a colour first.");
      return;
    }

    if (needsSize && sizes.length > 0 && !selectedSize) {
      setMessage("Please select a size first.");
      return;
    }

    if (variants.length && !selectedVariant) {
      setMessage("Selected size and colour combination is unavailable.");
      return;
    }

    if (selectedVariant && selectedVariant.is_active === false) {
      setMessage("This variant is currently unavailable.");
      return;
    }

    setActionLoading(true);
    setMessage("");

    try {
      await apiRequest("cart/items/", {
        method: "POST",
        authenticated: Boolean(
          localStorage.getItem("styla_access_token")
        ),
        body: {
          product: product.id,
          variant: selectedVariant?.id || null,
          quantity,
        },
      });

      setMessage("Product added to your bag successfully!");

      const cartResponse = await apiRequest("cart/", {
        method: "GET",
        authenticated: Boolean(
          localStorage.getItem("styla_access_token")
        ),
      });

      setBagCount(
        Number(
          cartResponse?.total_quantity ??
          cartResponse?.total_items ??
          0
        )
      );
    } catch (error) {
      console.error("Add to cart error:", error);
      setMessage(error.message || "Unable to add product to bag.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuyNow = async () => {
    await addToBag();
    // Checkout navigation is intentionally handled after
    // the successful add-to-cart response.
  };

  // ---------------------------------------------
  // WISHLIST API
  // ---------------------------------------------

  const toggleWishlist = async () => {
    if (!localStorage.getItem("styla_access_token")) {
      router.push("/login");
      return;
    }

    const productKey = String(product.id);
    const existingItemId = wishItemIds[productKey];

    setActionLoading(true);

    try {
      if (wish.includes(productKey) && existingItemId) {
        await apiRequest(`wishlist/items/${existingItemId}/`, {
          method: "DELETE",
          authenticated: true,
        });

        setWish((current) =>
          current.filter((id) => id !== productKey)
        );

        setWishItemIds((current) => {
          const updated = { ...current };
          delete updated[productKey];
          return updated;
        });

        setMessage("Removed from wishlist.");
      } else {
        const response = await apiRequest("wishlist/items/", {
          method: "POST",
          authenticated: true,
          body: {
            product: product.id,
            variant: selectedVariant?.id || null,
          },
        });

        setWish((current) =>
          current.includes(productKey)
            ? current
            : [...current, productKey]
        );

        if (response?.item?.id || response?.id) {
          setWishItemIds((current) => ({
            ...current,
            [productKey]: response.item?.id || response.id,
          }));
        } else {
          await fetchWishlist();
        }

        setMessage("Product added to wishlist.");
      }
    } catch (error) {
      console.error("Wishlist update error:", error);
      setMessage(error.message || "Unable to update wishlist.");
    } finally {
      setActionLoading(false);
    }
  };

  // ---------------------------------------------
  // COUPON UI
  // ---------------------------------------------

  const applyProductCoupon = (value = couponInput) => {
    const code = String(value || "").trim().toUpperCase();

    const isValid = PRODUCT_COUPONS.some(
      (coupon) => coupon.code === code
    );

    if (!isValid) {
      setAppliedCoupon("");
      setCouponMessage(
        "Invalid coupon code. Please choose an available offer."
      );

      localStorage.removeItem("styla_applied_coupon");
      return;
    }

    setAppliedCoupon(code);
    setCouponInput(code);

    setCouponMessage(
      `${code} saved. Final discount will be validated at checkout.`
    );

    localStorage.setItem("styla_applied_coupon", code);
  };

  const removeProductCoupon = () => {
    setAppliedCoupon("");
    setCouponInput("");
    setCouponMessage("Coupon removed.");
    localStorage.removeItem("styla_applied_coupon");
  };

  // ---------------------------------------------
  // THEME
  // ---------------------------------------------

  const toggleTheme = () => {
    setIsDark((current) => {
      const next = !current;

      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("styla_dark", next ? "1" : "0");

      return next;
    });
  };

  const handleDeliveryChange = (mode) => {
    setDeliveryMode(mode);
    localStorage.setItem("styla_delivery_mode", mode);
  };

  const handleCategorySelect = () => {
    router.push("/");
  };

  // ---------------------------------------------
  // LOADING AND ERROR STATES
  // ---------------------------------------------

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white dark:bg-[#151515]">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading product details...
        </p>
      </main>
    );
  }

  if (pageError || !product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 text-center dark:bg-[#151515]">
        <h2 className="text-xl font-bold text-[#282C3F] dark:text-white">
          {pageError || "Product not found"}
        </h2>

        <button
          type="button"
          onClick={fetchProduct}
          className="rounded-lg bg-[#FF3F6C] px-6 py-3 text-sm font-semibold text-white"
        >
          Try Again
        </button>

        <Link
          href="/products"
          className="text-sm font-semibold text-[#FF3F6C]"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  return (
    <>
      <Navbar
        cat="All"
        setCat={handleCategorySelect}
        q=""
        setQ={() => {}}
        wishCount={wish.length}
        bagCount={bagCount}
        onBagClick={() => router.push("/cart")}
        onThemeToggle={toggleTheme}
        isDark={isDark}
      />

      <main className="mx-auto max-w-[1440px] px-4 pb-16 pt-[104px] sm:px-6 lg:px-10">

        {/* BREADCRUMB */}

        <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Link href="/" className="hover:text-[#FF3F6C]">
            Home
          </Link>

          <span>/</span>

          <span>
            {product.category?.name ||
              product.category_name ||
              product.category ||
              "Products"}
          </span>

          <span>/</span>

          <span className="font-medium text-gray-800 dark:text-white">
            {product.name}
          </span>
        </nav>

        {/* PRODUCT MAIN SECTION */}

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">

          {/* LEFT: PRODUCT GALLERY */}

          <section className="min-w-0 lg:sticky lg:top-[100px] lg:self-start">
            <div className="flex flex-col gap-3 sm:flex-row">

              {galleryImages.length > 1 && (
                <div className="order-2 flex gap-3 overflow-x-auto pb-2 sm:order-1 sm:w-20 sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden sm:pb-0">
                  {galleryImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(image)}
                      aria-label={`Show product image ${index + 1}`}
                      aria-pressed={selectedImage === image}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                        selectedImage === image
                          ? "border-[#FF3F6C]"
                          : "border-gray-200 dark:border-gray-700"
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} view ${index + 1}`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div
                onClick={() => {
                  if (selectedImage) setImagePreviewOpen(true);
                }}
                className="group relative flex min-h-[420px] flex-1 cursor-zoom-in items-center justify-center overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 sm:min-h-[500px]"
              >
                <span className="text-8xl">🛍️</span>

                {selectedImage && (
                  <img
                    key={selectedImage}
                    src={selectedImage}
                    alt={product.name}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}

                {discount > 0 && (
                  <span className="absolute left-4 top-4 rounded bg-[#FF3F6C] px-3 py-2 text-xs font-bold text-white">
                    {discount}% OFF
                  </span>
                )}

                <span className="absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-2 text-xs font-semibold text-gray-800 shadow">
                  Click to zoom
                </span>
              </div>
            </div>
          </section>

          {/* RIGHT: PRODUCT INFORMATION */}

          <section className="min-w-0 space-y-5">

            {/* PRODUCT TITLE AND PRICE */}

            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827] sm:p-6">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                {product.brand?.name || product.brand || ""}
              </p>

              <h1 className="mt-2 text-2xl font-bold leading-tight text-[#282C3F] dark:text-white sm:text-3xl">
                {product.name}
              </h1>

              {product.rating != null && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-md border border-gray-200 px-3 py-1.5 text-sm dark:border-gray-700">
                  <span className="font-bold text-green-600">
                    ★ {product.rating}
                  </span>

                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Customer rating
                  </span>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span className="text-3xl font-bold text-[#282C3F] dark:text-white">
                  {inr(selectedVariant?.pricing ? getPrice(selectedVariant) : price)}
                </span>

                {mrp > price && (
                  <>
                    <s className="text-base text-gray-400">
                      {inr(mrp)}
                    </s>

                    <span className="text-sm font-bold text-[#FF3F6C]">
                      {discount}% OFF
                    </span>
                  </>
                )}
              </div>

              <p className="mt-1 text-xs text-green-600">
                Inclusive of all taxes
              </p>
            </div>

            {/* AVAILABLE COUPONS */}

            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#282C3F] dark:text-white">
                    Available Offers
                  </h2>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Select an offer to save its coupon code.
                  </p>
                </div>

                <span className="text-xl">🏷️</span>
              </div>

              <div className="mt-4 space-y-2">
                {PRODUCT_COUPONS
                  .slice(0, showAllOffers ? PRODUCT_COUPONS.length : 2)
                  .map((coupon) => (
                    <div
                      key={coupon.code}
                      className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${
                        appliedCoupon === coupon.code
                          ? "border-[#FF3F6C] bg-rose-50 dark:bg-rose-950/20"
                          : "border-gray-200 dark:border-gray-700"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#282C3F] dark:text-white">
                          {coupon.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {coupon.detail}
                        </p>

                        <p className="mt-1 text-[11px] font-semibold tracking-wider text-[#FF3F6C]">
                          CODE: {coupon.code}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => applyProductCoupon(coupon.code)}
                        className="shrink-0 rounded-md border border-[#FF3F6C] px-3 py-2 text-xs font-bold text-[#FF3F6C] transition hover:bg-rose-50 dark:hover:bg-rose-950/20"
                      >
                        {appliedCoupon === coupon.code ? "APPLIED ✓" : "APPLY"}
                      </button>
                    </div>
                  ))}
              </div>

              <button
                type="button"
                onClick={() => setShowAllOffers((prev) => !prev)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold text-[#FF3F6C] transition hover:bg-rose-50 dark:hover:bg-rose-950/20"
              >
                {showAllOffers ? "View Less ⌃" : "View More ⌄"}
              </button>

              <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-700">
                <label
                  htmlFor="product-coupon"
                  className="text-sm font-semibold text-[#282C3F] dark:text-white"
                >
                  Have a coupon code?
                </label>

                <div className="mt-2 flex gap-2">
                  <input
                    id="product-coupon"
                    type="text"
                    value={couponInput}
                    onChange={(event) =>
                      setCouponInput(event.target.value.toUpperCase())
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") applyProductCoupon();
                    }}
                    placeholder="Enter coupon code"
                    className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-transparent px-3 py-2.5 text-sm uppercase outline-none focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-[#0B1220] dark:text-white"
                  />

                  <button
                    type="button"
                    onClick={() => applyProductCoupon()}
                    className="rounded-lg bg-[#FF3F6C] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-600"
                  >
                    APPLY
                  </button>
                </div>

                {couponMessage && (
                  <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    {couponMessage}
                  </p>
                )}

                {appliedCoupon && (
                  <button
                    type="button"
                    onClick={removeProductCoupon}
                    className="mt-2 text-xs font-semibold text-[#FF3F6C] underline"
                  >
                    Remove applied coupon
                  </button>
                )}
              </div>
            </div>

            {/* COLOUR AND SIZE */}

            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827] sm:p-6">

              {colors.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#282C3F] dark:text-white">
                      Select Colour
                    </h3>

                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {selectedColor}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {colors.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        title={color.name}
                        aria-label={`Select ${color.name}`}
                        onClick={() => {
                          setSelectedColor(color.name);
                          setMessage("");
                        }}
                        className={`h-9 w-9 rounded-full border-2 ${
                          selectedColor === color.name
                            ? "border-[#FF3F6C] ring-2 ring-rose-200"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                        style={{
                          backgroundColor: color.value || color.name,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {needsSize && sizes.length > 0 && (
                <div className={colors.length ? "mt-6" : ""}>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#282C3F] dark:text-white">
                      Select Size
                    </h3>

                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className="text-xs font-bold text-[#FF3F6C] hover:underline"
                    >
                      SIZE GUIDE
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setMessage("");
                        }}
                        className={`min-w-10 rounded-md border px-3 py-2 text-xs font-semibold transition ${
                          selectedSize === size
                            ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                            : "border-gray-300 text-[#282C3F] hover:border-[#FF3F6C] dark:border-gray-700 dark:text-white"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* QUANTITY */}

              <div className="mt-6 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#282C3F] dark:text-white">
                  Quantity
                </h3>

                <div className="flex items-center gap-4 rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-700">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() =>
                      setQuantity((current) => Math.max(1, current - 1))
                    }
                    className="disabled:opacity-40 dark:text-white"
                  >
                    −
                  </button>

                  <span className="text-sm font-semibold dark:text-white">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    disabled={quantity >= 10 || (stock > 0 && quantity >= stock)}
                    onClick={() =>
                      setQuantity((current) => Math.min(10, current + 1))
                    }
                    className="disabled:opacity-40 dark:text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              {selectedVariant && stock > 0 && (
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                  {stock} items available
                </p>
              )}

              {/* ACTION BUTTONS */}

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={addToBag}
                  disabled={actionLoading}
                  className="rounded-lg bg-[#FF3F6C] px-3 py-3.5 text-xs font-bold tracking-wide text-white transition hover:bg-rose-600 disabled:opacity-50 sm:text-sm"
                >
                  {actionLoading ? "PLEASE WAIT..." : "ADD TO BAG"}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={actionLoading}
                  className="rounded-lg bg-[#282C3F] px-3 py-3.5 text-xs font-bold tracking-wide text-white transition hover:bg-black disabled:opacity-50 dark:bg-gray-700 sm:text-sm"
                >
                  BUY NOW
                </button>
              </div>

              <button
                type="button"
                onClick={toggleWishlist}
                disabled={actionLoading}
                className="mt-3 w-full rounded-lg border border-gray-300 py-3 text-sm font-semibold text-[#282C3F] transition hover:border-[#FF3F6C] hover:text-[#FF3F6C] disabled:opacity-50 dark:border-gray-700 dark:text-white"
              >
                {wish.includes(String(product.id)) ? "♥" : "♡"}{" "}
                {wish.includes(String(product.id))
                  ? "REMOVE FROM WISHLIST"
                  : "ADD TO WISHLIST"}
              </button>

              {message && (
                <p
                  role="status"
                  className="mt-3 text-xs font-medium text-[#FF3F6C]"
                >
                  {message}
                </p>
              )}
            </div>

            {/* DELIVERY CARD */}

            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-[#282C3F] dark:text-white">
                  Delivery Information
                </h2>

                <Link
                  href="/profile"
                  className="text-xs font-bold text-[#FF3F6C] hover:underline"
                >
                  {savedAddress ? "CHANGE ADDRESS" : "ADD ADDRESS"}
                </Link>
              </div>

              {savedAddress ? (
                <div className="mt-4 rounded-lg bg-gray-50 p-3 dark:bg-[#0B1220]">
                  <p className="text-sm font-semibold text-[#282C3F] dark:text-white">
                    Delivering to {savedAddress.name || "Your Address"}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                    {[
                      savedAddress.house,
                      savedAddress.area,
                      savedAddress.city,
                      savedAddress.state,
                      savedAddress.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                  Add your address to view delivery information.
                </p>
              )}

              <div className="mt-4 space-y-3">
                {[
                  {
                    id: "normal",
                    title: "Standard Delivery",
                    date: getDeliveryDateRange(5, 7),
                  },
                  {
                    id: "express",
                    title: "Express Delivery",
                    date: getDeliveryDateRange(2, 3),
                  },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleDeliveryChange(mode.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition ${
                      deliveryMode === mode.id
                        ? "border-[#FF3F6C] bg-rose-50 dark:bg-rose-950/20"
                        : "border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#282C3F] dark:text-white">
                        {mode.title}
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Estimated delivery: {mode.date}
                      </p>
                    </div>

                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        deliveryMode === mode.id
                          ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                          : "border-gray-400"
                      }`}
                    >
                      {deliveryMode === mode.id && "✓"}
                    </span>
                  </button>
                ))}
              </div>

              <p className="mt-3 text-[11px] leading-5 text-gray-500 dark:text-gray-400">
                Delivery estimates may vary depending on your PIN code,
                product availability and courier service. Final
                availability and charges are confirmed at checkout.
              </p>
            </div>

            {/* PRODUCT DETAILS */}

            <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827] sm:p-6">
              <h2 className="text-base font-bold text-[#282C3F] dark:text-white">
                Product Details
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
                {product.description || "Product information is not available."}
              </p>

              <div className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
                {[
                  ["Brand", product.brand?.name || product.brand],
                  [
                    "Category",
                    product.category?.name ||
                      product.category_name ||
                      product.category,
                  ],
                  ["Material", product.material],
                  ["Fabric", product.fabric],
                  ["SKU", product.sku],
                ]
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div
                      key={label}
                      className="flex justify-between gap-4 py-3 text-sm"
                    >
                      <span className="text-gray-500 dark:text-gray-400">
                        {label}
                      </span>

                      <span className="text-right font-medium text-[#282C3F] dark:text-white">
                        {typeof value === "object"
                          ? value.name || value.title || ""
                          : value}
                      </span>
                    </div>
                  ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  "✓ 100% Original",
                  "✓ Quality Assured",
                  "✓ Secure Shopping",
                  "✓ Easy Returns",
                ].map((label) => (
                  <div
                    key={label}
                    className="rounded-lg bg-gray-50 p-3 dark:bg-[#0B1220]"
                  >
                    <p className="text-xs font-semibold text-[#282C3F] dark:text-white">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* CUSTOMER REVIEWS */}

        <div className="mt-4 border-0 p-0">
          <ProductReviews product={product} />
        </div>

        {/* SIMILAR PRODUCTS */}

        {similarProducts.length > 0 && (
          <section className="mt-12">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#282C3F] dark:text-white sm:text-2xl">
                SIMILAR PRODUCTS
              </h2>

              <Link
                href="/products"
                className="text-xs font-bold text-[#FF3F6C] hover:underline"
              >
                VIEW ALL
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {similarProducts.map((item) => {
                const image = getProductImage(item);

                return (
                  <Link
                    key={item.id}
                    href={`/product/${item.id}`}
                    className="group overflow-hidden rounded-xl border border-gray-100 transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800"
                  >
                    <div className="relative flex h-44 items-center justify-center bg-gray-100 dark:bg-gray-800">
                      <span className="text-6xl">🛍️</span>

                      {image && (
                        <img
                          src={image}
                          alt={item.name}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="p-3">
                      <p className="text-xs font-bold text-[#282C3F] dark:text-white">
                        {item.brand?.name || item.brand || ""}
                      </p>

                      <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                        {item.name}
                      </p>

                      <p className="mt-2 text-sm font-bold text-[#282C3F] dark:text-white">
                        {inr(getPrice(item))}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* IMAGE PREVIEW */}

      {imagePreviewOpen && selectedImage && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setImagePreviewOpen(false)}
        >
          <button
            type="button"
            onClick={() => setImagePreviewOpen(false)}
            className="absolute right-5 top-5 text-3xl text-white"
          >
            ×
          </button>

          <img
            src={selectedImage}
            alt={product.name}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-full object-contain"
          />
        </div>
      )}

      {/* SIZE GUIDE */}

      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-gray-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#282C3F] dark:text-white">
                Size Guide
              </h2>

              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="text-xl dark:text-white"
              >
                ×
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-gray-600 dark:text-gray-300">
              Select the size you normally wear. For the most accurate
              fit, check the brand's official size measurements.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {sizes.map((size) => (
                <span
                  key={size}
                  className="rounded border border-gray-200 px-4 py-2 text-sm dark:border-gray-700 dark:text-white"
                >
                  {size}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BAG DRAWER */}

      {bagOpen && (
        <div
          onClick={() => setBagOpen(false)}
          className="fixed inset-0 z-[80] bg-black/50"
        />
      )}

      <aside
        aria-label="Shopping bag"
        aria-hidden={!bagOpen}
        className={`fixed right-0 top-0 z-[90] flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 dark:bg-gray-900 ${
          bagOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-bold text-[#282C3F] dark:text-white">
              Shopping Bag
            </h2>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              {bagCount} items in your bag
            </p>
          </div>

          <button
            type="button"
            onClick={() => setBagOpen(false)}
            className="text-xl text-[#282C3F] dark:text-white"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 p-5">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Your bag is synced with your Styla cart.
          </p>

          <Link
            href="/cart"
            onClick={() => setBagOpen(false)}
            className="mt-5 block rounded-lg bg-[#FF3F6C] py-3 text-center text-sm font-bold text-white"
          >
            VIEW BAG & CHECKOUT
          </Link>
        </div>
      </aside>

      <Footer />
    </>
  );
}
