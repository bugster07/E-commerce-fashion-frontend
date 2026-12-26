"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { PRODUCTS } from "../lib/data";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ProductReviews from "./ProductReviews";

const inr = (amount = 0) =>
  "₹" + Number(amount || 0).toLocaleString("en-IN");

const PRODUCT_COUPONS = [
  { code: "STYLE50", title: "FLAT 50% OFF", detail: "On fashion styles" },
  { code: "EXTRA20", title: "EXTRA 20% OFF", detail: "On selected collections" },
  { code: "SAVE300", title: "FLAT ₹300 OFF", detail: "On orders above ₹1,999" },
  { code: "FASHION40", title: "UP TO 40% OFF", detail: "On fashion picks" },
  { code: "BUY2GET1", title: "BUY 2 GET 1", detail: "Buy 2 items, get the cheapest free" },
  { code: "SAVE500", title: "FLAT ₹500 OFF", detail: "On orders above ₹2,999" },
];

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

// Identify product type
const getProductType = (item) => {
  if (!item) return "other";

  if (item.type) {
    return String(item.type).toLowerCase().trim();
  }

  const name = String(item.name || "").toLowerCase();
  const category = String(item.cat || "").toLowerCase();

  if (/t-shirt|t shirt|tee|hoodie/.test(name)) return "tshirt";
  if (/shirt|oxford|flannel/.test(name)) return "shirt";
  if (/dress|gown/.test(name)) return "dress";
  if (/jeans|trouser|pants|jogger|shorts|cargo/.test(name)) return "bottoms";
  if (/kurta|kurti/.test(name)) return "ethnicwear";
  if (/sneaker|shoe|sandal|heel|boot|loafer/.test(name)) return "footwear";
  if (/bag|backpack|tote/.test(name)) return "bag";
  if (/watch|sunglasses|scarf|belt|cap|necklace|earring/.test(name)) return "accessories";

  if (category === "footwear") return "footwear";
  if (category === "accessories") return "accessories";
  if (category === "kids") return "kids";

  return category || "other";
};

export default function ProductDetails({ product }) {
  const router = useRouter();

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [wish, setWish] = useState([]);
  const [bagItems, setBagItems] = useState([]);
  const [bagCount, setBagCount] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);

  const [isDark, setIsDark] = useState(false);
  const [message, setMessage] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [showAllOffers, setShowAllOffers] = useState(false);

  const [savedAddress, setSavedAddress] = useState(null);
  const [deliveryMode, setDeliveryMode] = useState("normal");

  const [selectedImage, setSelectedImage] = useState(
    product?.image || ""
  );

  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const needsSize = product?.cat !== "Accessories";

  const sizes =
    product?.cat === "Footwear"
      ? ["6", "7", "8", "9", "10"]
      : product?.cat === "Kids"
        ? ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"]
        : ["XS", "S", "M", "L", "XL", "XXL"];

  const colors = Array.isArray(product?.colors)
    ? product.colors
    : [];

  // PRODUCT IMAGE GALLERY
  // Main image + extra angles + colour-specific images
  const galleryImages = useMemo(() => {
    const images = [
      product?.image,
      ...(Array.isArray(product?.images) ? product.images : []),
      ...Object.values(product?.colorImages || {}),
    ];

    return [...new Set(images.filter(Boolean))];
  }, [product]);

  const discount =
    product?.mrp > product?.price && product?.mrp > 0
      ? Math.round(
        ((product.mrp - product.price) / product.mrp) * 100
      )
      : 0;

  useEffect(() => {
    const firstColor = product?.colors?.[0];

    setSelectedColor(
      typeof firstColor === "string"
        ? firstColor
        : firstColor?.name || ""
    );

    setSelectedSize("");
    setQuantity(1);
    setSelectedImage(product?.image || "");
    setMessage("");
  }, [product?.id, product?.image, product?.colors]);

  // Load bag and wishlist
  const loadSavedData = useCallback(() => {
    try {
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const savedWish = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );

      const savedVariants = JSON.parse(
        localStorage.getItem("styla_bag_variants") || "{}"
      );

      const updatedItems = Object.entries(savedBag)
        .map(([id, qty]) => ({
          product: PRODUCTS.find(
            (item) => String(item.id) === String(id)
          ),
          quantity: Number(qty),
          color: savedVariants[id]?.color || "",
          size: savedVariants[id]?.size || "",
        }))
        .filter(
          (item) =>
            item.product &&
            Number.isFinite(item.quantity) &&
            item.quantity > 0
        );

      setBagItems(updatedItems);

      setBagCount(
        updatedItems.reduce(
          (total, item) => total + item.quantity,
          0
        )
      );

      setWish(Array.isArray(savedWish) ? savedWish : []);
    } catch (error) {
      console.error("Unable to load shopping data:", error);
    }
  }, []);

  // Theme, saved data and coupon
  useEffect(() => {
    const savedTheme =
      localStorage.getItem("styla_dark") === "1" ||
      localStorage.getItem("styla_dark") === "true";

    setIsDark(savedTheme);

    document.documentElement.classList.toggle(
      "dark",
      savedTheme
    );

    loadSavedData();

    const savedCoupon =
      localStorage.getItem("styla_applied_coupon") || "";

    if (
      PRODUCT_COUPONS.some(
        (coupon) => coupon.code === savedCoupon
      )
    ) {
      setAppliedCoupon(savedCoupon);
      setCouponInput(savedCoupon);
      setCouponMessage(
        `${savedCoupon} saved. Discount will be calculated in your cart.`
      );
    }

    window.addEventListener("storage", loadSavedData);

    return () => {
      window.removeEventListener("storage", loadSavedData);
    };
  }, [loadSavedData]);

  // Load saved delivery address
  useEffect(() => {
    const loadAddress = () => {
      try {
        const savedMode = localStorage.getItem(
          "styla_delivery_mode"
        );

        if (savedMode === "express" || savedMode === "normal") {
          setDeliveryMode(savedMode);
        }

        const addresses = JSON.parse(
          localStorage.getItem("styla_addresses") || "[]"
        );

        if (Array.isArray(addresses) && addresses.length) {
          setSavedAddress(
            addresses.find((address) => address.isDefault) ||
            addresses[0]
          );
        } else {
          setSavedAddress(null);
        }
      } catch (error) {
        console.error("Unable to load address:", error);
      }
    };

    loadAddress();

    window.addEventListener("storage", loadAddress);

    return () => {
      window.removeEventListener("storage", loadAddress);
    };
  }, []);

  // Recently viewed
  useEffect(() => {
    if (!product?.id) return;

    try {
      const saved = JSON.parse(
        localStorage.getItem("styla_recently_viewed") || "[]"
      );

      const updated = [
        product.id,
        ...saved.filter(
          (id) => String(id) !== String(product.id)
        ),
      ].slice(0, 12);

      localStorage.setItem(
        "styla_recently_viewed",
        JSON.stringify(updated)
      );
    } catch (error) {
      console.error("Recently viewed error:", error);
    }
  }, [product?.id]);

  // Apply coupon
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
      `${code} saved! Your cart will calculate the discount based on the offer terms.`
    );

    localStorage.setItem("styla_applied_coupon", code);
  };

  // Remove coupon
  const removeProductCoupon = () => {
    setAppliedCoupon("");
    setCouponInput("");
    setCouponMessage("Coupon removed.");
    localStorage.removeItem("styla_applied_coupon");
  };

  // Add to bag
  const addToBag = () => {
    if (colors.length > 0 && !selectedColor) {
      setMessage("Please select a colour first.");
      return false;
    }

    if (needsSize && !selectedSize) {
      setMessage("Please select a size first.");
      return false;
    }

    try {
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const savedVariants = JSON.parse(
        localStorage.getItem("styla_bag_variants") || "{}"
      );

      savedBag[product.id] =
        (Number(savedBag[product.id]) || 0) + quantity;

      savedVariants[product.id] = {
        color: selectedColor || "",
        size: selectedSize || "",
      };

      localStorage.setItem(
        "styla_bag",
        JSON.stringify(savedBag)
      );

      localStorage.setItem(
        "styla_bag_variants",
        JSON.stringify(savedVariants)
      );

      loadSavedData();

      setMessage("Product added to your bag successfully!");
      return true;
    } catch (error) {
      console.error("Unable to add product:", error);
      setMessage("Unable to add product. Please try again.");
      return false;
    }
  };

  const handleBuyNow = () => {
    if (addToBag()) {
      router.push("/?checkout=1");
    }
  };

  // Update bag quantity
  const updateBagQuantity = (id, change) => {
    try {
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const savedVariants = JSON.parse(
        localStorage.getItem("styla_bag_variants") || "{}"
      );

      const nextQuantity =
        (Number(savedBag[id]) || 0) + change;

      if (nextQuantity <= 0) {
        delete savedBag[id];
        delete savedVariants[id];
      } else {
        savedBag[id] = nextQuantity;
      }

      localStorage.setItem(
        "styla_bag",
        JSON.stringify(savedBag)
      );

      localStorage.setItem(
        "styla_bag_variants",
        JSON.stringify(savedVariants)
      );

      loadSavedData();
    } catch (error) {
      console.error("Unable to update bag:", error);
    }
  };

  // Wishlist
  const toggleWishlist = () => {
    try {
      const savedWish = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );

      const updatedWish = savedWish.includes(product.id)
        ? savedWish.filter((id) => id !== product.id)
        : [...savedWish, product.id];

      localStorage.setItem(
        "styla_wish",
        JSON.stringify(updatedWish)
      );

      setWish(updatedWish);
    } catch (error) {
      console.error("Wishlist error:", error);
    }
  };

  // Theme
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

  const bagTotal = bagItems.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  // Similar products
  const similarProducts = useMemo(() => {
    if (!product) return [];

    const currentType = getProductType(product);

    return PRODUCTS
      .filter(
        (item) =>
          String(item.id) !== String(product.id) &&
          getProductType(item) === currentType
      )
      .sort((a, b) => {
        const sameBrandA = a.brand === product.brand ? 1 : 0;
        const sameBrandB = b.brand === product.brand ? 1 : 0;

        return sameBrandB - sameBrandA;
      })
      .slice(0, 4);
  }, [product]);

  const handleCategorySelect = () => {
    router.push("/");
  };

  return (
    <>
      <Navbar
        cat="All"
        setCat={handleCategorySelect}
        q=""
        setQ={() => { }}
        wishCount={wish.length}
        bagCount={bagCount}
        onBagClick={() => {
          loadSavedData();
          setBagOpen(true);
        }}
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
          <span>{product.cat || "Products"}</span>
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

              {/* IMAGE THUMBNAILS */}
              {galleryImages.length > 1 && (
                <div className="order-2 flex gap-3 overflow-x-auto pb-2 sm:order-1 sm:w-20 sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden sm:pb-0">
                  {galleryImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(image)}
                      aria-label={`Show product image ${index + 1}`}
                      aria-pressed={selectedImage === image}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${selectedImage === image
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

              {/* MAIN IMAGE */}
              <div
                onClick={() => {
                  if (selectedImage) setImagePreviewOpen(true);
                }}
                className={`group relative flex min-h-[420px] flex-1 cursor-zoom-in items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${product.g || "from-gray-100 to-gray-200"
                  } sm:min-h-[500px]`}
              >
                <span className="text-8xl">
                  {product.e || "🛍️"}
                </span>

                {selectedImage && (
                  <img
                    key={selectedImage}
                    src={selectedImage}
                    alt={product.name}
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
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
                {product.brand}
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
                  {inr(product.price)}
                </span>

                {product.mrp > product.price && (
                  <>
                    <s className="text-base text-gray-400">
                      {inr(product.mrp)}
                    </s>

                    {discount > 0 && (
                      <span className="text-sm font-bold text-[#FF3F6C]">
                        {discount}% OFF
                      </span>
                    )}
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
                    Apply a coupon now. Eligible discount will be calculated in your cart.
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
                      className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${appliedCoupon === coupon.code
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
                        className={`shrink-0 rounded-md px-3 py-2 text-xs font-bold transition ${appliedCoupon === coupon.code
                            ? "bg-[#FF3F6C] text-white"
                            : "border border-[#FF3F6C] text-[#FF3F6C] hover:bg-rose-50 dark:hover:bg-rose-950/20"
                          }`}
                      >
                        {appliedCoupon === coupon.code ? "APPLIED ✓" : "APPLY"}
                      </button>
                    </div>
                  ))}
              </div>

              {/* VIEW MORE / VIEW LESS */}
              {PRODUCT_COUPONS.length > 2 && (
                <button
                  type="button"
                  onClick={() => setShowAllOffers((prev) => !prev)}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold text-[#FF3F6C] transition hover:bg-rose-50 dark:hover:bg-rose-950/20"
                >
                  {showAllOffers ? (
                    <>
                      View Less
                      <span className="text-lg">⌃</span>
                    </>
                  ) : (
                    <>
                      View More
                      <span className="text-lg">⌄</span>
                    </>
                  )}
                </button>
              )}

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
                  <p
                    role="status"
                    className={`mt-3 text-xs ${appliedCoupon ? "text-green-600" : "text-rose-600"
                      }`}
                  >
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
                    {colors.map((color) => {
                      const colorName =
                        typeof color === "string"
                          ? color
                          : color.name;

                      const colorValue =
                        typeof color === "string"
                          ? color
                          : color.value;

                      return (
                        <button
                          key={colorName}
                          type="button"
                          title={colorName}
                          aria-label={`Select ${colorName}`}
                          onClick={() => {
                            setSelectedColor(colorName);

                            const colorImage =
                              product?.colorImages?.[colorName];

                            if (colorImage) {
                              setSelectedImage(colorImage);
                            }

                            setMessage("");
                          }}
                          className={`h-9 w-9 rounded-full border-2 ${selectedColor === colorName
                              ? "border-[#FF3F6C] ring-2 ring-rose-200"
                              : "border-gray-300 dark:border-gray-600"
                            }`}
                          style={{
                            backgroundColor: colorValue || colorName,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {needsSize && (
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
                        className={`min-w-10 rounded-md border px-3 py-2 text-xs font-semibold transition ${selectedSize === size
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
                      setQuantity((current) =>
                        Math.max(1, current - 1)
                      )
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
                    disabled={quantity >= 10}
                    onClick={() =>
                      setQuantity((current) =>
                        Math.min(10, current + 1)
                      )
                    }
                    className="disabled:opacity-40 dark:text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={addToBag}
                  className="rounded-lg bg-[#FF3F6C] px-3 py-3.5 text-xs font-bold tracking-wide text-white transition hover:bg-rose-600 sm:text-sm"
                >
                  ADD TO BAG
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="rounded-lg bg-[#282C3F] px-3 py-3.5 text-xs font-bold tracking-wide text-white transition hover:bg-black dark:bg-gray-700 sm:text-sm"
                >
                  BUY NOW
                </button>
              </div>

              <button
                type="button"
                onClick={toggleWishlist}
                className="mt-3 w-full rounded-lg border border-gray-300 py-3 text-sm font-semibold text-[#282C3F] transition hover:border-[#FF3F6C] hover:text-[#FF3F6C] dark:border-gray-700 dark:text-white"
              >
                {wish.includes(product.id) ? "♥" : "♡"}{" "}
                {wish.includes(product.id)
                  ? "REMOVE FROM WISHLIST"
                  : "ADD TO WISHLIST"}
              </button>

              {message && (
                <p
                  role="status"
                  className={`mt-3 text-xs font-medium ${message.includes("successfully")
                      ? "text-green-600"
                      : "text-rose-600"
                    }`}
                >
                  {message}
                </p>
              )}
            </div>            {/* DELIVERY CARD */}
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
                {/* STANDARD */}
                <button
                  type="button"
                  onClick={() => handleDeliveryChange("normal")}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition ${deliveryMode === "normal"
                      ? "border-[#FF3F6C] bg-rose-50 dark:bg-rose-950/20"
                      : "border-gray-200 dark:border-gray-700"
                    }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[#282C3F] dark:text-white">
                      Standard Delivery
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Estimated delivery:{" "}
                      {getDeliveryDateRange(5, 7)}
                    </p>
                  </div>

                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${deliveryMode === "normal"
                        ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                        : "border-gray-400"
                      }`}
                  >
                    {deliveryMode === "normal" && "✓"}
                  </span>
                </button>

                {/* EXPRESS */}
                <button
                  type="button"
                  onClick={() => handleDeliveryChange("express")}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition ${deliveryMode === "express"
                      ? "border-[#FF3F6C] bg-rose-50 dark:bg-rose-950/20"
                      : "border-gray-200 dark:border-gray-700"
                    }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[#282C3F] dark:text-white">
                      Express Delivery
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Estimated delivery:{" "}
                      {getDeliveryDateRange(2, 3)}
                    </p>
                  </div>

                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${deliveryMode === "express"
                        ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                        : "border-gray-400"
                      }`}
                  >
                    {deliveryMode === "express" && "✓"}
                  </span>
                </button>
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
                {product.description ||
                  `${product.name} by ${product.brand}. A stylish addition to your everyday wardrobe.`}
              </p>

              <div className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
                {[
                  ["Brand", product.brand],
                  ["Category", product.cat],
                  ["Material", product.material],
                  ["Fabric", product.fabric],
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
                        {value}
                      </span>
                    </div>
                  ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-gray-50 p-3 dark:bg-[#0B1220]">
                  <p className="text-xs font-semibold text-[#282C3F] dark:text-white">
                    ✓ 100% Original
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 dark:bg-[#0B1220]">
                  <p className="text-xs font-semibold text-[#282C3F] dark:text-white">
                    ✓ Quality Assured
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 dark:bg-[#0B1220]">
                  <p className="text-xs font-semibold text-[#282C3F] dark:text-white">
                    ✓ Secure Shopping
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 dark:bg-[#0B1220]">
                  <p className="text-xs font-semibold text-[#282C3F] dark:text-white">
                    ✓ Easy Returns
                  </p>
                </div>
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
              {similarProducts.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.id}`}
                  className="group overflow-hidden rounded-xl border border-gray-100 transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800"
                >
                  <div
                    className={`relative flex h-44 items-center justify-center bg-gradient-to-br ${item.g || "from-gray-100 to-gray-200"
                      }`}
                  >
                    <span className="text-6xl">
                      {item.e || "🛍️"}
                    </span>

                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="p-3">
                    <p className="text-xs font-bold text-[#282C3F] dark:text-white">
                      {item.brand}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                      {item.name}
                    </p>

                    <p className="mt-2 text-sm font-bold text-[#282C3F] dark:text-white">
                      {inr(item.price)}
                    </p>
                  </div>
                </Link>
              ))}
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

      {/* BAG BACKDROP */}
      {bagOpen && (
        <div
          onClick={() => setBagOpen(false)}
          className="fixed inset-0 z-[80] bg-black/50"
        />
      )}

      {/* BAG DRAWER */}
      <aside
        aria-label="Shopping bag"
        aria-hidden={!bagOpen}
        className={`fixed right-0 top-0 z-[90] flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 dark:bg-gray-900 ${bagOpen ? "translate-x-0" : "translate-x-full"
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

        <div className="flex-1 overflow-y-auto px-5">
          {bagItems.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-5xl">🛍️</p>

              <p className="mt-4 font-semibold text-[#282C3F] dark:text-white">
                Your bag is empty
              </p>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Add something you love!
              </p>
            </div>
          ) : (
            bagItems.map(
              ({ product: item, quantity: qty, color, size }) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 border-b border-gray-200 py-4 dark:border-gray-800"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#282C3F] dark:text-white">
                      {item.brand}
                    </p>

                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                      {item.name}
                    </p>

                    {(color || size) && (
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {color ? `Colour: ${color}` : ""}
                        {color && size ? " · " : ""}
                        {size ? `Size: ${size}` : ""}
                      </p>
                    )}

                    <p className="mt-1 text-sm font-bold text-[#282C3F] dark:text-white">
                      {inr(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateBagQuantity(item.id, -1)
                      }
                      className="h-7 w-7 rounded border border-gray-300 dark:border-gray-700 dark:text-white"
                    >
                      −
                    </button>

                    <span className="w-4 text-center text-sm text-[#282C3F] dark:text-white">
                      {qty}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        updateBagQuantity(item.id, 1)
                      }
                      className="h-7 w-7 rounded border border-gray-300 dark:border-gray-700 dark:text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              )
            )
          )}
        </div>

        {bagCount > 0 && (
          <div className="border-t border-gray-200 p-5 dark:border-gray-800">
            <div className="mb-4 flex justify-between text-lg font-bold text-[#282C3F] dark:text-white">
              <span>Total Amount</span>
              <span>{inr(bagTotal)}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setBagOpen(false);
                router.push("/?checkout=1");
              }}
              className="w-full rounded-lg bg-[#FF3F6C] py-3 font-bold text-white transition hover:bg-rose-600"
            >
              VIEW BAG & CHECKOUT
            </button>
          </div>
        )}
      </aside>

      <Footer />
    </>
  );
}