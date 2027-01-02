
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { apiRequest } from "../lib/api";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getList = (data) => {
  const response = data?.data ?? data;

  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.items)) return response.items;
  if (Array.isArray(response?.data)) return response.data;

  return [];
};

const getOrderId = (order) =>
  String(
    order?.id ??
      order?.order_id ??
      order?.order_number ??
      order?.order_number_display ??
      ""
  );

const getItems = (order) =>
  order?.items ??
  order?.order_items ??
  order?.line_items ??
  order?.products ??
  [];

const getItemName = (item) =>
  item?.product_name ??
  item?.name ??
  item?.product?.name ??
  "Product";

const getItemImage = (item) => {
  const image =
    item?.image ??
    item?.product_image ??
    item?.product?.image ??
    item?.product?.thumbnail ??
    item?.product?.primary_image?.image ??
    "";

  if (typeof image === "string") return image;

  return image?.url || image?.image || "";
};

const getItemPrice = (item) =>
  Number(
    item?.unit_price ??
      item?.price ??
      item?.product?.price ??
      0
  );

const getItemQuantity = (item) =>
  Number(item?.quantity ?? item?.qty ?? 1);

const getAddress = (order) =>
  order?.shipping_address ??
  order?.delivery_address ??
  order?.address ??
  {};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function OrdersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [wish, setWish] = useState([]);
  const [bagCount, setBagCount] = useState(0);
  const [isDark, setIsDark] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const detailsId = searchParams.get("details");

  // FETCH ORDERS
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("orders/", {
        method: "GET",
        authenticated: true,
      });

      setOrders(getList(response));
    } catch (err) {
      console.error("Fetch orders error:", err);

      setError(
        err?.status === 401
          ? "Please log in to view your orders."
          : err?.message ||
              "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // FETCH WISHLIST AND CART COUNT
  const fetchNavbarCounts = useCallback(async () => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("styla_access_token")
        : null;

    if (!token) return;

    try {
      const [wishlistResponse, cartResponse] = await Promise.all([
        apiRequest("wishlist/", {
          method: "GET",
          authenticated: true,
        }),
        apiRequest("cart/", {
          method: "GET",
          authenticated: true,
        }),
      ]);

      setWish(getList(wishlistResponse));

      const cart = cartResponse?.data ?? cartResponse;
      const cartItems = getList(cart);

      const count =
        cart?.total_quantity ??
        cart?.total_items ??
        cart?.item_count ??
        cartItems.reduce(
          (sum, item) => sum + Number(item.quantity || 1),
          0
        );

      setBagCount(Number(count) || 0);
    } catch (err) {
      console.error("Navbar counts error:", err);
    }
  }, []);

  useEffect(() => {
    try {
      setIsDark(localStorage.getItem("styla_dark") === "true");
    } catch {
      setIsDark(false);
    }

    fetchOrders();
    fetchNavbarCounts();
  }, [fetchOrders, fetchNavbarCounts]);

  // FETCH FULL ORDER DETAILS
  useEffect(() => {
    if (!detailsId) {
      setSelectedOrder(null);
      setDetailsError("");
      return;
    }

    let cancelled = false;

    const fetchOrderDetails = async () => {
      try {
        setDetailsLoading(true);
        setDetailsError("");
        setSelectedOrder(null);

        const response = await apiRequest(
          `orders/${encodeURIComponent(detailsId)}/`,
          {
            method: "GET",
            authenticated: true,
          }
        );

        const detail = response?.data ?? response;

        if (!cancelled) {
          setSelectedOrder(detail);
        }
      } catch (err) {
        console.error("Fetch order details error:", err);

        if (!cancelled) {
          setDetailsError(
            err?.message || "Unable to load order details."
          );
        }
      } finally {
        if (!cancelled) {
          setDetailsLoading(false);
        }
      }
    };

    fetchOrderDetails();

    return () => {
      cancelled = true;
    };
  }, [detailsId]);

  const handleThemeToggle = () => {
    setIsDark((previous) => {
      const next = !previous;
      localStorage.setItem("styla_dark", String(next));
      return next;
    });
  };

  const openDetails = (id) => {
    if (!id) return;

    router.push(`/orders?details=${encodeURIComponent(id)}`);
  };

  const closeDetails = () => {
    router.push("/orders");
  };

  const itemCount = (order) =>
    getItems(order).reduce(
      (sum, item) => sum + getItemQuantity(item),
      0
    );

  const getTotal = (order) =>
    Number(
      order?.grand_total ??
        order?.total_amount ??
        order?.total ??
        order?.amount ??
        0
    );

  const getOrderDate = (order) =>
    order?.created_at ??
    order?.createdAt ??
    order?.order_date ??
    order?.date;

  const getStatus = (order) =>
    order?.status_display ??
    order?.status ??
    "Status unavailable";

  const getAddressText = (order) => {
    const address = getAddress(order);

    const parts = [
      address?.city,
      address?.state,
    ].filter(Boolean);

    return parts.length ? parts.join(", ") : "Not available";
  };

  const detailsOrder = selectedOrder;
  const detailsItems = detailsOrder ? getItems(detailsOrder) : [];
  const detailsAddress = detailsOrder
    ? getAddress(detailsOrder)
    : {};

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-[#F5F5F6] text-[#282C3F] dark:bg-[#151515] dark:text-white">

        <Navbar
          cat="All"
          setCat={() => router.push("/products")}
          q=""
          setQ={() => {}}
          wishCount={wish.length}
          bagCount={bagCount}
          onBagClick={() => router.push("/cart")}
          onThemeToggle={handleThemeToggle}
          isDark={isDark}
        />

        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">

          {/* PAGE HEADING */}

          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF3F6C]">
                Your Styla account
              </p>

              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                My Orders
              </h1>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                View your order history and order details.
              </p>
            </div>

            <Link
              href="/products"
              className="rounded-lg bg-[#FF3F6C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#e8325e]"
            >
              Continue Shopping
            </Link>
          </div>

          {/* LOADING */}

          {loading && (
            <section className="rounded-2xl bg-white p-10 text-center shadow-sm dark:bg-[#222]">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#FFE0E8] border-t-[#FF3F6C]" />

              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                Loading your orders...
              </p>
            </section>
          )}

          {/* ERROR */}

          {!loading && error && (
            <section className="rounded-2xl bg-white p-8 text-center shadow-sm dark:bg-[#222]">
              <p className="text-sm text-red-500">{error}</p>

              <button
                onClick={fetchOrders}
                className="mt-5 rounded-lg bg-[#FF3F6C] px-6 py-3 text-sm font-semibold text-white"
              >
                Try Again
              </button>
            </section>
          )}

          {/* EMPTY STATE */}

          {!loading && !error && orders.length === 0 && (
            <section className="rounded-2xl bg-white p-10 text-center shadow-sm dark:bg-[#222]">
              <div className="mb-4 text-5xl">📦</div>

              <h2 className="text-xl font-bold">
                No orders yet
              </h2>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Your placed orders will appear here.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex rounded-lg bg-[#FF3F6C] px-6 py-3 text-sm font-semibold text-white"
              >
                Start Shopping
              </Link>
            </section>
          )}

          {/* ORDERS LIST */}

          {!loading && !error && orders.length > 0 && (
            <div className="space-y-5">
              {orders.map((order, index) => {
                const items = getItems(order);
                const id = getOrderId(order);

                return (
                  <article
                    key={id || index}
                    className="rounded-xl bg-white p-5 shadow-sm dark:bg-[#222] sm:p-6"
                  >
                    <div className="flex flex-wrap justify-between gap-3 border-b border-gray-100 pb-4 dark:border-gray-700">

                      <div>
                        <p className="text-xs text-gray-400">
                          ORDER ID
                        </p>

                        <p className="mt-1 text-sm font-bold">
                          {id || "Not available"}
                        </p>
                        {order?.id && (
                          <Link href={`/order-detail/${order.id}`} className="text-xs font-bold text-[#FF3F6C]">View details</Link>
                        )}
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">
                          ORDER DATE
                        </p>

                        <p className="mt-1 text-sm font-semibold">
                          {formatDate(getOrderDate(order))}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">
                          TOTAL
                        </p>

                        <p className="mt-1 text-sm font-bold">
                          {money(getTotal(order))}
                        </p>
                      </div>

                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3">

                      {items.slice(0, 3).map((item, itemIndex) => {
                        const image = getItemImage(item);

                        return (
                          <div
                            key={`${id}-${item.id ?? itemIndex}`}
                            className="flex h-20 w-16 items-center justify-center overflow-hidden rounded-lg bg-[#F5F5F6] dark:bg-[#333]"
                          >
                            {image ? (
                              <img
                                src={image}
                                alt={getItemName(item)}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="text-2xl">👕</span>
                            )}
                          </div>
                        );
                      })}

                      <div className="min-w-[150px] flex-1">
                        <p className="text-sm font-semibold">
                          {itemCount(order)} item(s)
                        </p>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {items
                            .slice(0, 2)
                            .map(getItemName)
                            .join(", ") || "Order items"}
                          {items.length > 2 ? " and more" : ""}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <span className="inline-flex rounded-full bg-[#FFF0F4] px-3 py-1.5 text-xs font-semibold text-[#FF3F6C] dark:bg-[#492431] dark:text-[#FF9BB4]">
                          {getStatus(order)}
                        </span>
                      </div>

                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4 dark:border-gray-700">

                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Delivery to: {getAddressText(order)}
                      </p>

                      <button
                        onClick={() => openDetails(id)}
                        disabled={!id}
                        className="text-sm font-bold text-[#FF3F6C] hover:underline disabled:opacity-50"
                      >
                        View Details →
                      </button>

                    </div>

                    {/* EXPANDED ORDER DETAILS */}

                    {detailsId === id && (
                      <div className="mt-5 rounded-lg bg-[#F8F8F8] p-4 dark:bg-[#303030]">

                        <h3 className="mb-3 text-sm font-bold">
                          Order Details
                        </h3>

                        {detailsLoading && (
                          <p className="py-4 text-sm text-gray-500">
                            Loading order details...
                          </p>
                        )}

                        {detailsError && (
                          <div className="py-3 text-sm text-red-500">
                            <p>{detailsError}</p>

                            <button
                              type="button"
                              onClick={() => openDetails(id)}
                              className="mt-2 font-semibold underline"
                            >
                              Retry
                            </button>
                          </div>
                        )}

                        {detailsOrder && (
                          <>
                            {detailsItems.map((item, itemIndex) => (
                              <div
                                key={item.id ?? itemIndex}
                                className="flex justify-between gap-3 py-2 text-sm"
                              >
                                <span>
                                  {getItemName(item)} ×{" "}
                                  {getItemQuantity(item)}
                                </span>

                                <span className="font-semibold">
                                  {money(
                                    getItemPrice(item) *
                                      getItemQuantity(item)
                                  )}
                                </span>
                              </div>
                            ))}

                            <div className="mt-3 space-y-2 border-t border-gray-200 pt-3 text-sm dark:border-gray-600">

                              <p>
                                <strong>Delivery address:</strong>{" "}
                                {[
                                  detailsAddress?.name,
                                  detailsAddress?.house,
                                  detailsAddress?.address_line_1,
                                  detailsAddress?.area,
                                  detailsAddress?.city,
                                  detailsAddress?.state,
                                  detailsAddress?.pincode ??
                                    detailsAddress?.postal_code,
                                ]
                                  .filter(Boolean)
                                  .join(", ") || "Not available"}
                              </p>

                              <p>
                                <strong>Mobile:</strong>{" "}
                                {detailsAddress?.phone ??
                                  detailsAddress?.phone_number ??
                                  "Not available"}
                              </p>

                              <p>
                                <strong>Order total:</strong>{" "}
                                {money(getTotal(detailsOrder))}
                              </p>

                              <p>
                                <strong>Payment status:</strong>{" "}
                                {detailsOrder?.payment_status_display ??
                                  detailsOrder?.payment_status ??
                                  "Not available"}
                              </p>

                            </div>

                            <Link
                              href={`/track-order?orderId=${encodeURIComponent(id)}`}
                              className="mt-5 inline-block text-sm font-bold text-[#FF3F6C] hover:underline"
                            >
                              Track this order →
                            </Link>
                          </>
                        )}

                        <button
                          onClick={closeDetails}
                          className="mt-4 block text-xs font-semibold text-gray-500 hover:text-[#FF3F6C]"
                        >
                          Close details
                        </button>

                      </div>
                    )}

                  </article>
                );
              })}
            </div>
          )}

        </main>

        <Footer />

      </div>
    </div>
  );
}
