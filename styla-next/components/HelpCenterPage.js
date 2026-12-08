
"use client";

import { useMemo, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const categories = [
  { name: "Orders", icon: "📦", description: "Order status and updates" },
  { name: "Payments", icon: "💳", description: "Payment and billing help" },
  { name: "Returns", icon: "↩️", description: "Returns and refunds" },
  { name: "Delivery", icon: "🚚", description: "Shipping and delivery" },
  { name: "Account", icon: "👤", description: "Profile and account help" },
  { name: "Products", icon: "👗", description: "Product and size queries" },
];

const faqs = [
  {
    category: "Orders",
    question: "How can I track my order?",
    answer:
      "Visit the Track Order page and enter your order details to check the available tracking information.",
  },
  {
    category: "Orders",
    question: "Can I cancel my order?",
    answer:
      "Cancellation may be available before your order is shipped. Check your order status or read our Cancellation Policy.",
  },
  {
    category: "Orders",
    question: "Where can I see my order history?",
    answer:
      "Visit the Orders section to view your previous orders and their available details.",
  },
  {
    category: "Payments",
    question: "Which payment methods are supported?",
    answer:
      "Available payment methods will be displayed during checkout. Payment gateway integration is required to enable actual transactions.",
  },
  {
    category: "Payments",
    question: "What if my payment fails?",
    answer:
      "Check your payment confirmation and bank statement before trying again. Contact support if money was deducted but your order was not confirmed.",
  },
  {
    category: "Returns",
    question: "How can I return a product?",
    answer:
      "Please review the Return & Refund Policy for eligibility and instructions. Actual return requests depend on backend integration.",
  },
  {
    category: "Returns",
    question: "When will I receive my refund?",
    answer:
      "Refund processing time depends on the payment method and payment provider. Check your refund confirmation for further details.",
  },
  {
    category: "Delivery",
    question: "How much does delivery cost?",
    answer:
      "Applicable delivery charges, if any, should be shown during checkout before you place your order.",
  },
  {
    category: "Delivery",
    question: "What if my order is delayed?",
    answer:
      "Check your order tracking information first. If there is no update, contact customer support with your order ID.",
  },
  {
    category: "Account",
    question: "How can I update my profile?",
    answer:
      "Visit your Profile page to view and update the profile information supported by the current website.",
  },
  {
    category: "Products",
    question: "How do I choose the correct size?",
    answer:
      "Check the Size Guide before placing an order. Product-specific size information should be checked whenever available.",
  },
  {
    category: "Products",
    question: "Can I save products for later?",
    answer:
      "Yes. Use the wishlist option on a product to save it and revisit it from your Wishlist page.",
  },
];

export default function HelpCenterPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState(null);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === "All" || faq.category === activeCategory;

      const matchesSearch =
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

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
          We're Here to Help
        </span>

        <h1 className="mt-6 text-3xl font-extrabold md:text-5xl">
          How Can We Help You?
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
          Find answers to your questions about orders, payments,
          returns and everything Styla.
        </p>

        <div className="mx-auto mt-8 flex max-w-2xl items-center rounded-xl border border-white bg-white px-4 shadow-sm focus-within:border-[#FF3F6C]">
          <span className="text-xl text-[#9698A3]">⌕</span>
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpenIndex(null);
            }}
            placeholder="Search for answers..."
            className="w-full bg-transparent px-4 py-4 text-sm outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-xs font-bold text-[#FF3F6C]"
            >
              Clear
            </button>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
            Browse Topics
          </p>
          <h2 className="mt-3 text-2xl font-extrabold">
            What Do You Need Help With?
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => {
                setActiveCategory(category.name);
                setOpenIndex(null);
              }}
              className={`rounded-2xl border p-5 text-center transition hover:-translate-y-1 hover:border-[#FF3F6C] ${
                activeCategory === category.name
                  ? "border-[#FF3F6C] bg-[#FFF0F4]"
                  : "border-gray-100 bg-white"
              }`}
            >
              <span className="text-3xl">{category.icon}</span>
              <h3 className="mt-3 text-sm font-extrabold">
                {category.name}
              </h3>
              <p className="mt-1 text-[10px] leading-5 text-[#9698A3]">
                {category.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-4xl px-5 pb-16 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
              Frequently Asked Questions
            </p>
            <h2 className="mt-2 text-2xl font-extrabold">
              Popular Questions
            </h2>
          </div>

          <button
            onClick={() => {
              setActiveCategory("All");
              setSearch("");
              setOpenIndex(null);
            }}
            className="text-xs font-bold text-[#FF3F6C]"
          >
            View All Topics ↗
          </button>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {["All", ...categories.map((item) => item.name)].map((item) => (
            <button
              key={item}
              onClick={() => {
                setActiveCategory(item);
                setOpenIndex(null);
              }}
              className={`rounded-full px-4 py-2.5 text-xs font-bold transition ${
                activeCategory === item
                  ? "bg-[#282C3F] text-white"
                  : "bg-[#F5F5F6] text-[#696B79] hover:bg-[#FFF0F4]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-3">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => (
              <article
                key={faq.question}
                className="overflow-hidden rounded-xl border border-gray-100"
              >
                <button
                  onClick={() =>
                    setOpenIndex(openIndex === index ? null : index)
                  }
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF3F6C]">
                      {faq.category}
                    </span>
                    <h3 className="mt-1 text-sm font-bold">
                      {faq.question}
                    </h3>
                  </div>

                  <span className="text-xl font-light text-[#FF3F6C]">
                    {openIndex === index ? "−" : "+"}
                  </span>
                </button>

                {openIndex === index && (
                  <div className="border-t border-gray-100 bg-[#FAFAFA] px-5 py-4">
                    <p className="text-sm leading-7 text-[#696B79]">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </article>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 p-10 text-center">
              <span className="text-4xl">🔍</span>
              <h3 className="mt-4 font-extrabold">
                No Matching Questions
              </h3>
              <p className="mt-2 text-sm text-[#696B79]">
                Try another keyword or browse all topics.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                className="mt-4 text-sm font-bold text-[#FF3F6C]"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Support options */}
      <section className="bg-[#F8F8F9] px-5 py-16 md:px-8">
        <div className="mx-auto max-w-6xl text-center">
          <h2 className="text-2xl font-extrabold">
            Still Need Help?
          </h2>
          <p className="mt-3 text-sm text-[#696B79]">
            Can't find the answer? Reach out to our support team.
          </p>

          <div className="mt-9 grid gap-5 text-left sm:grid-cols-2">
            <a
              href="/contact"
              className="rounded-2xl bg-white p-7 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-3xl">💬</span>
              <h3 className="mt-4 font-extrabold">Contact Support</h3>
              <p className="mt-2 text-sm leading-6 text-[#696B79]">
                Send us your query through the contact page.
              </p>
              <span className="mt-5 inline-block text-sm font-bold text-[#FF3F6C]">
                Get in Touch →
              </span>
            </a>

            <a
              href="/track-order"
              className="rounded-2xl bg-white p-7 transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-3xl">📦</span>
              <h3 className="mt-4 font-extrabold">Track Your Order</h3>
              <p className="mt-2 text-sm leading-6 text-[#696B79]">
                Check the available status of your order.
              </p>
              <span className="mt-5 inline-block text-sm font-bold text-[#FF3F6C]">
                Track Order →
              </span>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
