
import Navbar from "./Navbar";
import Footer from "./Footer";

const sections = [
  {
    number: "01",
    title: "Order Cancellation",
    content:
      "Customers may request cancellation of an order before it is processed or shipped. Once an order has been dispatched, cancellation through the website may no longer be available.",
  },
  {
    number: "02",
    title: "How to Request Cancellation",
    content:
      "Visit the Orders section in your account, select the relevant order and use the cancellation option if available. You can also contact our support team with your order details.",
  },
  {
    number: "03",
    title: "Orders That Cannot Be Cancelled",
    content:
      "Orders that have already been shipped or delivered may not be eligible for cancellation. Such orders may instead be covered by the applicable return policy.",
  },
  {
    number: "04",
    title: "Refunds for Cancelled Orders",
    content:
      "If payment has already been collected, an eligible cancellation will be processed for a refund. The refund method and processing time will depend on the original payment method and payment provider.",
  },
  {
    number: "05",
    title: "Partial Order Cancellation",
    content:
      "If an order contains multiple products, cancellation of individual items may be subject to order-processing status and availability.",
  },
  {
    number: "06",
    title: "Cancellation by Styla",
    content:
      "Styla may cancel an order due to product unavailability, pricing or listing errors, payment issues, or other operational reasons. Customers will be informed when possible.",
  },
  {
    number: "07",
    title: "Need Assistance?",
    content:
      "For cancellation-related questions, contact our customer support team through the Contact Us page and share your order ID.",
  },
];

export default function CancellationPolicyPage() {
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
      <section className="bg-[#FFF0F4] px-5 py-16 text-center md:py-20">
        <span className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
          Customer Support
        </span>

        <h1 className="mt-6 text-3xl font-extrabold md:text-5xl">
          Cancellation Policy
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
          Plans changed? Here's what you need to know about
          cancelling your Styla order.
        </p>

        <p className="mt-5 text-xs text-[#9698A3]">
          Please read this policy before requesting cancellation.
        </p>
      </section>

      {/* Main content */}
      <section className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-20">
        <div className="rounded-2xl border border-pink-100 bg-[#FFFAFB] p-6 md:p-8">
          <div className="flex items-start gap-4">
            <span className="text-3xl">📦</span>
            <div>
              <h2 className="text-lg font-extrabold">
                Before You Cancel
              </h2>
              <p className="mt-2 text-sm leading-7 text-[#696B79]">
                Cancellation eligibility depends on the current status
                of your order. We recommend submitting your request as
                early as possible.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-extrabold">
            Cancellation Guidelines
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#696B79]">
            The following guidelines explain how cancellation requests
            are handled on Styla.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          {sections.map((section) => (
            <article
              key={section.number}
              className="rounded-2xl border border-gray-100 p-6 transition hover:border-pink-200 md:p-7"
            >
              <div className="flex items-start gap-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F4] text-sm font-extrabold text-[#FF3F6C]">
                  {section.number}
                </span>

                <div>
                  <h3 className="text-base font-extrabold">
                    {section.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#696B79]">
                    {section.content}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Support CTA */}
        <div className="mt-12 rounded-3xl bg-[#282C3F] px-6 py-10 text-center text-white md:px-10">
          <span className="text-3xl">💬</span>

          <h2 className="mt-4 text-2xl font-extrabold">
            Need Help With Your Order?
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-300">
            Our support team can help you with cancellation-related
            questions and order assistance.
          </p>

          <a
            href="/contact"
            className="mt-7 inline-flex rounded-lg bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325c]"
          >
            Contact Support →
          </a>
        </div>

        <p className="mt-10 text-center text-xs leading-6 text-[#9698A3]">
          Note: This is a draft policy for the Styla frontend.
          Final cancellation rules, eligibility and refund timelines
          should be confirmed before production.
        </p>
      </section>

      <Footer />
    </main>
  );
}
