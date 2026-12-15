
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

export default function ProductDetails({ product }) {
  const router = useRouter();

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState(
    product?.colors?.[0]?.name ||
      (typeof product?.colors?.[0] === "string"
        ? product.colors[0]
        : "")
  );

  const [quantity, setQuantity] = useState(1);
  const [wish, setWish] = useState([]);
  const [bagItems, setBagItems] = useState([]);
  const [bagCount, setBagCount] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [message, setMessage] = useState("");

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

  const galleryImages = useMemo(() => {
    return [
      ...new Set(
        [product?.image, ...(product?.images || [])].filter(Boolean)
      ),
    ];
  }, [product]);

  const discount =
    product?.mrp > product?.price && product?.mrp > 0
      ? Math.round(
          ((product.mrp - product.price) / product.mrp) * 100
        )
      : 0;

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
            (item) => item.id === Number(id)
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
      setBagItems([]);
      setBagCount(0);
      setWish([]);
    }
  }, []);

  useEffect(() => {
    const savedTheme =
      localStorage.getItem("styla_dark") === "1";

    setIsDark(savedTheme);

    document.documentElement.classList.toggle(
      "dark",
      savedTheme
    );

    loadSavedData();

    const handleStorageChange = () => loadSavedData();

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener(
        "storage",
        handleStorageChange
      );
    };
  }, [loadSavedData]);

  useEffect(() => {
    if (!product?.id) return;

    try {
      const key = "styla_recently_viewed";

      const saved = JSON.parse(
        localStorage.getItem(key) || "[]"
      );

      const updated = [
        product.id,
        ...saved.filter(
          (id) => String(id) !== String(product.id)
        ),
      ].slice(0, 12);

      localStorage.setItem(key, JSON.stringify(updated));
    } catch (error) {
      console.error(
        "Could not save recently viewed products:",
        error
      );
    }
  }, [product?.id]);

  // ADD PRODUCT TO BAG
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

      setMessage(
        "Product with selected colour and size added to your bag!"
      );

      return true;
    } catch (error) {
      console.error("Unable to add product:", error);
      setMessage("Unable to add product. Please try again.");
      return false;
    }
  };

  const handleBuyNow = () => {
    const added = addToBag();

    if (added) {
      router.push("/?checkout=1");
    }
  };

  // UPDATE BAG QUANTITY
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

  // WISHLIST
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
      console.error("Unable to update wishlist:", error);
    }
  };

  // DARK MODE
  const toggleTheme = () => {
    setIsDark((current) => {
      const next = !current;

      document.documentElement.classList.toggle(
        "dark",
        next
      );

      localStorage.setItem(
        "styla_dark",
        next ? "1" : "0"
      );

      return next;
    });
  };

  const bagTotal = bagItems.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  const similarProducts = PRODUCTS.filter(
    (item) =>
      item.cat === product.cat &&
      item.id !== product.id
  ).slice(0, 4);

  const handleCategorySelect = () => {
    router.push("/");
  };

  return (
    <>
      <Navbar
        cat="All"
        setCat={handleCategorySelect}
        q=""
        setQ={() => {}}
        wishCount={wish.length}
        bagCount={bagCount}
        onBagClick={() => {
          loadSavedData();
          setBagOpen(true);
        }}
        onThemeToggle={toggleTheme}
        isDark={isDark}
      />

      <main className="mx-auto max-w-[1500px] px-4 py-8 lg:px-8">
        {/* BREADCRUMB */}
        <div className="mb-6 text-xs text-gray-500 dark:text-gray-400">
          <Link href="/" className="hover:text-rose-600">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span>{product.cat || "Products"}</span>
          <span className="mx-2">/</span>
          <span className="text-[#282C3F] dark:text-white">
            {product.name}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12">
          {/* PRODUCT GALLERY */}
          <section>
            <div
              className={`group relative flex min-h-[420px] cursor-zoom-in items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${
                product.g || "from-gray-100 to-gray-200"
              } sm:min-h-[600px]`}
              onClick={() => {
                if (selectedImage) setImagePreviewOpen(true);
              }}
            >
              <span className="text-8xl">
                {product.e || "🛍️"}
              </span>

              {selectedImage && (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  onError={() => setSelectedImage("")}
                />
              )}

              {discount > 0 && (
                <span className="absolute left-5 top-5 rounded bg-rose-600 px-3 py-2 text-sm font-bold text-white">
                  {discount}% OFF
                </span>
              )}

              <span className="absolute bottom-4 right-4 rounded-full bg-white/90 px-3 py-2 text-xs font-semibold text-gray-800 shadow">
                ⌕ Click to zoom
              </span>
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {galleryImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`View product image ${index + 1}`}
                    className={`h-20 w-20 overflow-hidden rounded-lg border-2 ${
                      selectedImage === image
                        ? "border-rose-500"
                        : "border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* PRODUCT INFORMATION */}
          <section className="py-2">
            <p className="text-sm font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {product.brand}
            </p>

            <h1 className="mt-2 text-2xl font-bold text-[#282C3F] dark:text-white sm:text-3xl">
              {product.name}
            </h1>

            {product.rating != null && (
              <div className="mt-4 inline-flex items-center gap-2 rounded border border-gray-200 px-3 py-2 dark:border-gray-700">
                <span className="font-bold text-[#282C3F] dark:text-white">
                  ★ {product.rating}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Customer Rating
                </span>
              </div>
            )}

            <hr className="my-6 border-gray-200 dark:border-gray-700" />

            {/* PRICE */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-[#282C3F] dark:text-white">
                {inr(product.price)}
              </span>

              {product.mrp > product.price && (
                <>
                  <s className="text-lg text-gray-400">
                    {inr(product.mrp)}
                  </s>

                  {discount > 0 && (
                    <span className="text-lg font-bold text-rose-500">
                      {discount}% OFF
                    </span>
                  )}
                </>
              )}
            </div>

            <p className="mt-2 text-sm font-medium text-green-600">
              Inclusive of all taxes
            </p>

            <hr className="my-6 border-gray-200 dark:border-gray-700" />

            {/* COLOUR SELECTION */}
            {colors.length > 0 && (
              <div className="mb-7">
                <h3 className="mb-3 font-bold text-[#282C3F] dark:text-white">
                  SELECT COLOUR
                  {selectedColor && (
                    <span className="ml-2 font-normal text-gray-500">
                      - {selectedColor}
                    </span>
                  )}
                </h3>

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
                          setMessage("");
                        }}
                        className={`h-9 w-9 rounded-full border-2 ${
                          selectedColor === colorName
                            ? "border-rose-500 ring-2 ring-rose-200"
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

            {/* SIZE SELECTION */}
            {needsSize && (
              <div className="mb-7">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold text-[#282C3F] dark:text-white">
                    SELECT SIZE
                  </h3>

                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="text-sm font-semibold text-rose-500 hover:underline"
                  >
                    SIZE GUIDE
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setMessage("");
                      }}
                      className={`flex h-12 min-w-12 items-center justify-center rounded-full border px-4 font-semibold transition ${
                        selectedSize === size
                          ? "border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950"
                          : "border-gray-300 text-[#282C3F] hover:border-rose-500 dark:border-gray-700 dark:text-white"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUANTITY */}
            <div className="mt-7">
              <h3 className="mb-3 font-bold text-[#282C3F] dark:text-white">
                QUANTITY
              </h3>

              <div className="inline-flex items-center gap-5 rounded border border-gray-300 px-4 py-3 dark:border-gray-700">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() =>
                    setQuantity((current) =>
                      Math.max(1, current - 1)
                    )
                  }
                  className="disabled:opacity-40 dark:text-white"
                  aria-label="Decrease quantity"
                >
                  −
                </button>

                <span className="font-semibold dark:text-white">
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
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={addToBag}
                className="rounded-lg bg-[#FF3F6C] px-6 py-4 font-bold text-white transition hover:bg-rose-600"
              >
                🛍 ADD TO BAG
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="rounded-lg bg-[#282C3F] px-6 py-4 font-bold text-white transition hover:bg-black"
              >
                BUY NOW
              </button>
            </div>

            <button
              type="button"
              onClick={toggleWishlist}
              className="mt-3 w-full rounded-lg border border-gray-300 px-6 py-4 font-bold text-[#282C3F] transition hover:border-rose-500 hover:text-rose-600 dark:border-gray-700 dark:text-white"
            >
              {wish.includes(product.id) ? "❤️" : "♡"}{" "}
              {wish.includes(product.id)
                ? "REMOVE FROM WISHLIST"
                : "ADD TO WISHLIST"}
            </button>

            {message && (
              <p
                role="status"
                className={`mt-4 text-sm font-medium ${
                  message.includes("added")
                    ? "text-green-600"
                    : "text-rose-600"
                }`}
              >
                {message}
              </p>
            )}

            {/* PRODUCT DESCRIPTION */}
            <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-700">
              <h3 className="font-bold text-[#282C3F] dark:text-white">
                PRODUCT DESCRIPTION
              </h3>

              <p className="mt-3 text-sm leading-7 text-gray-600 dark:text-gray-300">
                {product.description ||
                  `${product.name} by ${product.brand}. Explore this stylish ${product.cat || "fashion"} product, designed to complement your everyday look.`}
              </p>

              {product.material && (
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                  <strong>Material:</strong> {product.material}
                </p>
              )}

              {product.fabric && (
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  <strong>Fabric:</strong> {product.fabric}
                </p>
              )}
            </div>

            {/* DELIVERY INFORMATION */}
            <div className="mt-7 rounded-lg border border-gray-200 p-5 dark:border-gray-700">
              <h3 className="font-bold text-[#282C3F] dark:text-white">
                DELIVERY & SERVICES
              </h3>

              <div className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-300">
                <p>✓ 100% Original Products</p>
                <p>✓ Easy Returns & Exchanges</p>
                <p>✓ Secure Shopping</p>
                <p>✓ Quality Assured</p>
              </div>
            </div>
          </section>
        </div>

        {/* CUSTOMER REVIEWS */}
        <ProductReviews product={product} />

        {/* SIMILAR PRODUCTS */}
        {similarProducts.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-7 text-2xl font-bold text-[#282C3F] dark:text-white">
              YOU MAY ALSO LIKE
            </h2>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {similarProducts.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.id}`}
                  className="group overflow-hidden rounded-lg border border-gray-100 transition hover:shadow-lg dark:border-gray-800"
                >
                  <div
                    className={`relative flex h-48 items-center justify-center bg-gradient-to-br ${
                      item.g || "from-gray-100 to-gray-200"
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
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    )}
                  </div>

                  <div className="p-3">
                    <p className="text-sm font-bold text-[#282C3F] dark:text-white">
                      {item.brand}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500 dark:text-gray-400">
                      {item.name}
                    </p>

                    <p className="mt-2 font-bold text-[#282C3F] dark:text-white">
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
            aria-label="Close image preview"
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
            aria-labelledby="size-guide-title"
            className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-gray-900"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2
                id="size-guide-title"
                className="text-lg font-bold text-[#282C3F] dark:text-white"
              >
                Size Guide
              </h2>

              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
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
            aria-label="Close bag"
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
                      onClick={() => updateBagQuantity(item.id, -1)}
                      aria-label="Decrease quantity"
                      className="h-7 w-7 rounded border border-gray-300 dark:border-gray-700 dark:text-white"
                    >
                      −
                    </button>

                    <span className="w-4 text-center text-sm text-[#282C3F] dark:text-white">
                      {qty}
                    </span>

                    <button
                      type="button"
                      onClick={() => updateBagQuantity(item.id, 1)}
                      aria-label="Increase quantity"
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
              className="w-full rounded bg-rose-600 py-3 font-bold text-white transition hover:bg-rose-700"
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
