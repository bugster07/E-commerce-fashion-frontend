
"use client";

import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";

const shippingSteps = [
  {
    number: "01",
    title: "Order Placed",
    description:
      "Once you complete your order, you will receive an order confirmation.",
    icon: "🛍️",
  },
  {
    number: "02",
    title: "Order Processing",
    description:
      "Your order is prepared and packed for dispatch.",
    icon: "📦",
  },
  {
    number: "03",
    title: "Order Shipped",
    description:
      "Your package is handed over to the delivery partner.",
    icon: "🚚",
  },
  {
    number: "04",
    title: "Delivered",
    description:
      "Your order reaches your delivery address.",
    icon: "🏠",
  },
];

const shippingFAQs = [
  {
    question: "How long does delivery take?",
    answer:
      "Delivery timelines depend on your location, product availability and courier service. An estimated delivery date may be displayed during checkout.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Visit the Orders section of your account to view your order details and available status information.",
  },
  {
    question: "Can I change my delivery address?",
    answer:
      "Address changes may be possible before dispatch. Please contact our support team as soon as possible.",
  },
  {
    question: "What if I am unavailable during delivery?",
    answer:
      "The delivery partner may attempt another delivery depending on its delivery policy. Please check the available delivery updates.",
  },
];

export default function ShippingPolicyPage() {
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
      <section className="bg-gradient-to-r from-rose-50 via-pink-50 to-orange-50 px-5 py-16 text-center">
        <span className="text-xs font-bold uppercase tracking-[3px] text-[#FF3F6C]">
          Delivery Information
        </span>

        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Shipping <span className="text-[#FF3F6C]">Policy</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
          Everything you need to know about order processing,
          shipping, delivery and tracking your Styla orders.
        </p>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-5xl px-5 py-14">
        <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-6 md:p-9">
          <h2 className="text-xl font-extrabold">Our Shipping Promise</h2>
          <p className="mt-4 text-sm leading-8 text-[#696B79]">
            At Styla, we aim to make your shopping experience smooth
            from checkout to delivery. We want your selected products
            to reach you safely and conveniently.
          </p>
          <p className="mt-3 text-sm leading-8 text-[#696B79]">
            Shipping availability, charges and estimated delivery
            timelines may vary depending on the delivery location
            and product availability.
          </p>
        </div>
      </section>

      {/* Shipping Process */}
      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-10">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[3px] text-[#FF3F6C]">
            How It Works
          </span>
          <h2 className="mt-3 text-3xl font-extrabold">
            Your Order Journey
          </h2>
          <p className="mt-3 text-sm text-[#696B79]">
            Four simple steps from your shopping bag to your doorstep.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {shippingSteps.map((step) => (
            <article
              key={step.number}
              className="rounded-2xl border border-gray-100 p-6 text-center transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-3xl">
                {step.icon}
              </div>

              <p className="mt-5 text-xs font-bold tracking-widest text-[#FF3F6C]">
                STEP {step.number}
              </p>

              <h3 className="mt-2 text-lg font-extrabold">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Shipping Details */}
      <section className="bg-[#F9F9FA] px-5 py-16">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[3px] text-[#FF3F6C]">
              Important Information
            </span>
            <h2 className="mt-3 text-3xl font-extrabold">
              Shipping Details
            </h2>
          </div>

          <div className="mt-10 space-y-5">
            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">1. Order Processing</h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                Orders are processed after successful order placement.
                Processing time may vary depending on product availability
                and operational requirements.
              </p>
            </article>

            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">2. Shipping Charges</h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                Applicable delivery charges, if any, should be displayed
                in your order summary before checkout is completed.
              </p>
            </article>

            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">3. Estimated Delivery</h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                Estimated delivery dates are indicative and may change
                due to location, courier availability, weather or
                unforeseen circumstances.
              </p>
            </article>

            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">4. Delivery Address</h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                Please provide a complete and accurate delivery address,
                including your postal code and contact number, while
                placing an order.
              </p>
            </article>

            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">5. Delayed or Failed Delivery</h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                If your order is delayed or delivery cannot be completed,
                please contact our support team for assistance.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-5xl px-5 py-16">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold">
            Shipping FAQs
          </h2>
          <p className="mt-3 text-sm text-[#696B79]">
            Quick answers to common delivery questions.
          </p>
        </div>

        <div className="mt-8 space-y-5">
          {shippingFAQs.map((faq) => (
            <article
              key={faq.question}
              className="rounded-xl border border-gray-100 p-6"
            >
              <h3 className="font-bold">{faq.question}</h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                {faq.answer}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="mx-5 mb-16 rounded-2xl bg-[#282C3F] px-6 py-12 text-center text-white md:mx-auto md:max-w-7xl">
        <h2 className="text-2xl font-extrabold md:text-3xl">
          Need Help With Your Delivery?
        </h2>

        <p className="mt-3 text-sm text-gray-300">
          Our support team is here to help with your shipping queries.
        </p>

        <Link
          href="/contact"
          className="mt-7 inline-block rounded-lg bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325e]"
        >
          CONTACT SUPPORT →
        </Link>
      </section>

      <Footer />
    </main>
  );
}
