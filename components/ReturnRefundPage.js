
"use client";

import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";

const returnSteps = [
  {
    number: "01",
    icon: "📋",
    title: "Submit a Request",
    description:
      "Contact our support team with your order details and reason for return.",
  },
  {
    number: "02",
    icon: "📦",
    title: "Product Review",
    description:
      "The return request and product eligibility will be reviewed.",
  },
  {
    number: "03",
    icon: "🚚",
    title: "Return Process",
    description:
      "Follow the return instructions shared by the support team.",
  },
  {
    number: "04",
    icon: "💳",
    title: "Refund Process",
    description:
      "Eligible refunds will be processed according to the applicable policy.",
  },
];

const returnFAQs = [
  {
    question: "How can I request a return?",
    answer:
      "Contact our support team through the Contact Us page and share your order ID, product details and reason for return.",
  },
  {
    question: "How long does a refund take?",
    answer:
      "Refund timelines depend on the payment method and applicable payment provider processing time. The confirmed timeline should be communicated when your refund is approved.",
  },
  {
    question: "Can I return a damaged or defective product?",
    answer:
      "If your product arrives damaged or defective, contact our support team with your order details and clear photographs of the issue.",
  },
  {
    question: "Can I cancel my order?",
    answer:
      "Cancellation availability may depend on the order status. Contact support as early as possible for assistance.",
  },
  {
    question: "Will shipping charges be refunded?",
    answer:
      "Shipping charge refunds depend on the applicable return and refund terms. Please confirm the details with our support team.",
  },
];

export default function ReturnRefundPage() {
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
          Customer Protection
        </span>

        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Returns & <span className="text-[#FF3F6C]">Refunds</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
          Your satisfaction matters to us. Find out how returns,
          cancellations and refunds work at Styla.
        </p>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-5xl px-5 py-14">
        <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-6 md:p-9">
          <div className="flex items-center gap-3">
            <span className="text-3xl">♡</span>
            <h2 className="text-xl font-extrabold">
              Our Return & Refund Policy
            </h2>
          </div>

          <p className="mt-5 text-sm leading-8 text-[#696B79]">
            At Styla, we want you to feel confident while shopping.
            If you experience an issue with an order, our support team
            can help you understand the applicable return and refund
            process.
          </p>

          <p className="mt-3 text-sm leading-8 text-[#696B79]">
            Return eligibility, timelines, product conditions and
            refund methods are subject to the final policies applicable
            to your purchase.
          </p>
        </div>
      </section>

      {/* Return Process */}
      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-10">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[3px] text-[#FF3F6C]">
            Simple Process
          </span>

          <h2 className="mt-3 text-3xl font-extrabold">
            How Returns Work
          </h2>

          <p className="mt-3 text-sm text-[#696B79]">
            Follow these steps to request assistance with your order.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {returnSteps.map((step) => (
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

      {/* Policy Details */}
      <section className="bg-[#F9F9FA] px-5 py-16">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[3px] text-[#FF3F6C]">
              Policy Information
            </span>

            <h2 className="mt-3 text-3xl font-extrabold">
              Important Guidelines
            </h2>
          </div>

          <div className="mt-10 space-y-5">
            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">
                1. Return Eligibility
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                Products may be eligible for return depending on
                their category, condition and the applicable return
                terms. Please check the product-specific policy before
                making a request.
              </p>
            </article>

            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">
                2. Product Condition
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                Returned products may need to be unused and in their
                original packaging, with tags and accessories intact,
                wherever applicable.
              </p>
            </article>

            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">
                3. Damaged or Incorrect Products
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                If you receive a damaged, defective or incorrect
                product, please contact support with your order
                details and supporting photographs.
              </p>
            </article>

            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">
                4. Refund Method
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                Approved refunds will be processed through the
                applicable refund method. The exact process and
                timeline will be communicated by support.
              </p>
            </article>

            <article className="rounded-xl bg-white p-6">
              <h3 className="font-extrabold">
                5. Order Cancellation
              </h3>
              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                Cancellation requests may be accepted depending on
                the stage of order processing. Once an order has
                been dispatched, cancellation may no longer be
                available.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-5xl px-5 py-16">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold">
            Returns & Refund FAQs
          </h2>

          <p className="mt-3 text-sm text-[#696B79]">
            Common questions about returns and refunds.
          </p>
        </div>

        <div className="mt-8 space-y-5">
          {returnFAQs.map((faq) => (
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

      {/* CTA */}
      <section className="mx-5 mb-16 rounded-2xl bg-[#282C3F] px-6 py-12 text-center text-white md:mx-auto md:max-w-7xl">
        <h2 className="text-2xl font-extrabold md:text-3xl">
          Need Help With a Return?
        </h2>

        <p className="mt-3 text-sm text-gray-300">
          Our support team is here to help you with your concerns.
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
