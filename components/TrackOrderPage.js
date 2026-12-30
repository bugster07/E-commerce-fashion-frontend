
"use client";

import { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { apiRequest } from "../lib/api";

const getList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.results)) return data.data.results;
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

const getTrackingEvents = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.events)) return data.events;
  if (Array.isArray(data?.tracking_events)) return data.tracking_events;
  if (Array.isArray(data?.data?.events)) return data.data.events;
  if (Array.isArray(data?.data?.tracking_events))
    return data.data.tracking_events;
  return [];
};

const formatDate = (value) => {
  if (!value) return "Date not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [trackingEvents, setTrackingEvents] = useState([]);
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTrackOrder = async (e) => {
    e.preventDefault();

    setError("");
    setOrder(null);
    setShipment(null);
    setTrackingEvents([]);

    const searchedId = orderId.trim();

    if (!searchedId) {
      setError("Please enter your Order ID.");
      return;
    }

    try {
      setLoading(true);

      // Fetch orders belonging to the authenticated customer.
      const ordersResponse = await apiRequest("orders/", {
        method: "GET",
        authenticated: true,
      });

      const orders = getList(ordersResponse);

      const foundOrder = orders.find(
        (item) =>
          getOrderId(item).toLowerCase() === searchedId.toLowerCase()
      );

      if (!foundOrder) {
        setError(
          "Order not found in your account. Please check the Order ID."
        );
        return;
      }

      setOrder(foundOrder);

      // Fetch the customer's shipments.
      const shipmentsResponse = await apiRequest(
        "shipping/marketplace/shipments/",
        {
          method: "GET",
          authenticated: true,
        }
      );

      const shipments = getList(shipmentsResponse);

      const orderIdentifiers = [
        String(foundOrder.id ?? ""),
        String(foundOrder.order_id ?? ""),
        String(foundOrder.order_number ?? ""),
        String(foundOrder.order_number_display ?? ""),
      ].filter(Boolean);

      const foundShipment = shipments.find((item) => {
        const shipmentOrderId = String(
          item.order?.id ??
          item.order_id ??
          item.order ??
          item.order_number ??
          ""
        );

        return orderIdentifiers.includes(shipmentOrderId);
      });

      if (!foundShipment) {
        setError(
          "Your order was found, but shipment tracking information is not available yet."
        );
        return;
      }

      setShipment(foundShipment);

      const shipmentId =
        foundShipment.id ??
        foundShipment.shipment_id;

      if (!shipmentId) {
        setError("Shipment information is missing its tracking ID.");
        return;
      }

      // Fetch actual tracking updates for this shipment.
      const trackingResponse = await apiRequest(
        `shipping/marketplace/shipments/${shipmentId}/tracking/`,
        {
          method: "GET",
          authenticated: true,
        }
      );

      setTrackingEvents(getTrackingEvents(trackingResponse));
    } catch (err) {
      console.error("Track order error:", err);

      setError(
        err?.message ||
          "Unable to track your order right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const orderTotal = Number(
    order?.total_amount ??
    order?.total ??
    order?.grand_total ??
    order?.amount ??
    0
  );

  const orderDate =
    order?.created_at ??
    order?.createdAt ??
    order?.date;

  const orderStatus =
    order?.status ??
    shipment?.status ??
    "Status unavailable";

  return (
    <main className="min-h-screen bg-white text-[#282C3F]">
      <Navbar
        cat="All"
        setCat={() => {}}
        q=""
        setQ={() => {}}
        wishCount={0}
        bagCount={0}
        onBagClick={() => (window.location.href = "/cart")}
        isDark={false}
        onThemeToggle={() => {}}
      />

      {/* Hero */}
      <section className="bg-[#FFF0F4] px-5 py-14 text-center md:py-20">
        <span className="inline-block rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
          Order Updates
        </span>

        <h1 className="mt-5 text-3xl font-extrabold md:text-5xl">
          Track Your Order
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
          Enter your order ID to check your order information and delivery
          progress.
        </p>
      </section>

      {/* Tracking Form */}
      <section className="mx-auto max-w-5xl px-5 py-14 md:py-20">
        <div className="mx-auto max-w-2xl rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-9">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0F4] text-2xl">
              📦
            </div>

            <h2 className="mt-5 text-xl font-extrabold">
              Find Your Order
            </h2>

            <p className="mt-2 text-sm text-[#696B79]">
              Enter the Order ID associated with your account.
            </p>
          </div>

          <form onSubmit={handleTrackOrder} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-bold">
                Order ID
              </label>

              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Enter your Order ID"
                disabled={loading}
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#FF3F6C] disabled:bg-gray-50"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#FF3F6C] py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Tracking..." : "Track Order →"}
            </button>
          </form>
        </div>

        {/* Order Result */}
        {order && (
          <div className="mt-10 rounded-2xl border border-gray-100 p-6 md:p-9">
            <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold text-[#9698A3]">
                  ORDER ID
                </p>
                <h2 className="mt-1 text-xl font-extrabold">
                  {getOrderId(order)}
                </h2>
              </div>

              <span className="w-fit rounded-full bg-[#FFF0F4] px-4 py-2 text-xs font-bold text-[#FF3F6C]">
                {orderStatus}
              </span>
            </div>

            <div className="grid gap-5 py-6 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#9698A3]">Order Amount</p>
                <p className="mt-1 text-lg font-extrabold">
                  ₹{orderTotal.toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#9698A3]">Order Date</p>
                <p className="mt-1 text-sm font-bold">
                  {formatDate(orderDate)}
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-7">
              <h3 className="mb-7 text-lg font-extrabold">
                Order Progress
              </h3>

              {trackingEvents.length > 0 ? (
                <div className="space-y-7">
                  {trackingEvents.map((event, index) => (
                    <div
                      key={event.id ?? `${event.status ?? "event"}-${index}`}
                      className="flex gap-4"
                    >
                      <div className="flex flex-col items-center">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF3F6C] text-sm font-bold text-white">
                          ✓
                        </div>

                        {index !== trackingEvents.length - 1 && (
                          <div className="mt-2 min-h-8 w-0.5 bg-[#FF3F6C]" />
                        )}
                      </div>

                      <div className="pb-2">
                        <h4 className="text-sm font-extrabold text-[#282C3F]">
                          {event.status_display ??
                            event.status ??
                            event.title ??
                            event.description ??
                            "Tracking update"}
                        </h4>

                        {event.description && (
                          <p className="mt-1 text-xs leading-6 text-[#9698A3]">
                            {event.description}
                          </p>
                        )}

                        <p className="mt-1 text-xs font-semibold text-[#696B79]">
                          {formatDate(
                            event.timestamp ??
                            event.created_at ??
                            event.date ??
                            event.updated_at
                          )}
                        </p>

                        {event.location && (
                          <p className="mt-1 text-xs text-[#9698A3]">
                            {event.location}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg bg-[#FFF0F4] p-4 text-sm text-[#696B79]">
                  Shipment found. Tracking updates have not been received
                  yet.
                </p>
              )}
            </div>

            <a
              href="/contact"
              className="mt-6 inline-block text-sm font-bold text-[#FF3F6C] hover:underline"
            >
              Need help with your order? Contact Us →
            </a>
          </div>
        )}

        {/* Help */}
        <div className="mt-10 rounded-2xl bg-[#F5F5F6] p-6 text-center">
          <h3 className="font-extrabold">
            Having trouble tracking your order?
          </h3>

          <p className="mt-2 text-sm text-[#696B79]">
            Our support team can help you with order-related questions.
          </p>

          <a
            href="/contact"
            className="mt-4 inline-block text-sm font-bold text-[#FF3F6C]"
          >
            Contact Support →
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
