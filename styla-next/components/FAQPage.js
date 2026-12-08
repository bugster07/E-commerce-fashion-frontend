
"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";

const faqData = [
  {
    category: "Orders",
    questions: [
      {
        question: "How can I place an order on Styla?",
        answer:
          "Browse our collections, select your favourite product, choose the available options and add it to your shopping bag. Follow the checkout steps to complete your order.",
      },
      {
        question: "How can I check my order status?",
        answer:
          "Visit the Orders section from your account to view your order history and available order details.",
      },
      {
        question: "Can I modify or cancel my order?",
        answer:
          "Order modification and cancellation depend on the order status and applicable policies. Please contact our support team for assistance.",
      },
    ],
  },
  {
    category: "Payments",
    questions: [
      {
        question: "What payment methods are available?",
        answer:
          "Available payment methods will be displayed during checkout. Payment options depend on the payment services integrated with Styla.",
      },
      {
        question: "What should I do if my payment fails?",
        answer:
          "Check your payment details and try again. If the amount has been deducted but your order is not confirmed, contact customer support.",
      },
    ],
  },
  {
    category: "Shipping & Delivery",
    questions: [
      {
        question: "How long does delivery take?",
        answer:
          "Delivery timelines depend on your location and product availability. The estimated delivery information should be displayed during checkout.",
      },
      {
        question: "Can I change my delivery address?",
        answer:
          "Address changes may depend on the order status. Contact support as soon as possible if you need to update your delivery details.",
      },
    ],
  },
  {
    category: "Returns & Refunds",
    questions: [
      {
        question: "How can I return a product?",
        answer:
          "Please refer to our Return & Refund Policy for information about return eligibility and the return process.",
      },
      {
        question: "How will I receive my refund?",
        answer:
          "Refund methods and timelines depend on the payment method and applicable refund policy.",
      },
    ],
  },
  {
    category: "Account",
    questions: [
      {
        question: "How can I update my profile?",
        answer:
          "Visit the Profile section to view and update your available personal details and saved addresses.",
      },
      {
        question: "How can I contact Styla support?",
        answer:
          "Visit our Contact Us page and use the contact form to share your question or concern.",
      },
    ],
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openQuestion, setOpenQuestion] = useState(null);
  const [search, setSearch] = useState("");

  const categories = [
    "All",
    ...faqData.map((item) => item.category),
  ];

  const filteredFAQs = faqData
    .filter(
      (group) =>
        activeCategory === "All" ||
        group.category === activeCategory
    )
    .map((group) => ({
      ...group,
      questions: group.questions.filter(
        (item) =>
          item.question.toLowerCase().includes(search.toLowerCase()) ||
          item.answer.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((group) => group.questions.length > 0);

  const toggleQuestion = (id) => {
    setOpenQuestion(openQuestion === id ? null : id);
  };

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
          Help Center
        </span>

        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Frequently Asked <span className="text-[#FF3F6C]">Questions</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
          Find quick answers to common questions about shopping,
          orders, payments, shipping and more.
        </p>

        {/* Search */}
        <div className="mx-auto mt-8 flex max-w-xl items-center rounded-xl border border-gray-200 bg-white px-4 shadow-sm focus-within:border-[#FF3F6C]">
          <span className="text-xl text-gray-400">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpenQuestion(null);
            }}
            placeholder="Search your question..."
            className="w-full bg-transparent px-3 py-4 text-sm outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-xs font-bold text-[#FF3F6C]"
            >
              CLEAR
            </button>
          )}
        </div>
      </section>

      {/* FAQ Content */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
        {/* Categories */}
        <div className="mb-10 flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setActiveCategory(category);
                setOpenQuestion(null);
              }}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                activeCategory === category
                  ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                  : "border-gray-200 bg-white text-[#696B79] hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mx-auto max-w-4xl space-y-9">
          {filteredFAQs.length > 0 ? (
            filteredFAQs.map((group) => (
              <div key={group.category}>
                <h2 className="mb-4 text-lg font-extrabold">
                  {group.category}
                </h2>

                <div className="space-y-3">
                  {group.questions.map((item, index) => {
                    const id = `${group.category}-${index}`;
                    const isOpen = openQuestion === id;

                    return (
                      <article
                        key={id}
                        className={`overflow-hidden rounded-xl border transition ${
                          isOpen
                            ? "border-rose-200 shadow-sm"
                            : "border-gray-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleQuestion(id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left"
                        >
                          <span className="text-sm font-bold md:text-base">
                            {item.question}
                          </span>

                          <span className="shrink-0 text-xl font-bold text-[#FF3F6C]">
                            {isOpen ? "−" : "+"}
                          </span>
                        </button>

                        {isOpen && (
                          <div className="border-t border-gray-100 px-5 py-5">
                            <p className="text-sm leading-7 text-[#696B79]">
                              {item.answer}
                            </p>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-2xl bg-[#F9F9FA] px-5 py-14 text-center">
              <div className="text-4xl">🔍</div>
              <h3 className="mt-4 text-lg font-extrabold">
                No questions found
              </h3>
              <p className="mt-2 text-sm text-[#696B79]">
                Try another keyword or select a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                className="mt-5 text-sm font-bold text-[#FF3F6C]"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Support CTA */}
      <section className="mx-5 mb-16 rounded-2xl bg-[#282C3F] px-6 py-14 text-center text-white md:mx-auto md:max-w-7xl">
        <h2 className="text-2xl font-extrabold md:text-3xl">
          Still Have Questions?
        </h2>

        <p className="mt-3 text-sm text-gray-300">
          Can't find the answer you're looking for? Get in touch with us.
        </p>

        <Link
          href="/contact"
          className="mt-7 inline-block rounded-lg bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325e]"
        >
          CONTACT US →
        </Link>
      </section>

      <Footer />
    </main>
  );
}
