
"use client";

import { useState } from "react";
import { apiRequest } from "../lib/api";
import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSubmitted(false);
    setError("");
    setSending(true);

    try {
      const res = await apiRequest("contact/", {
        method: "POST",
        authenticated: false,
        body: {
          full_name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject,
          message: form.message.trim(),
        },
      });
      setSubmitted(res.reference_code);
      setForm(initialForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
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
          We're Here to Help
        </span>

        <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
          Get in <span className="text-[#FF3F6C]">Touch</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
          Have a question, need assistance, or want to share feedback?
          We'd love to hear from you.
        </p>
      </section>

      {/* Contact section */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-5 md:px-10">
        {/* Contact information */}
        <div className="md:col-span-2">
          <h2 className="text-2xl font-extrabold">
            Let's Talk
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#696B79]">
            Our team is ready to help you with your shopping experience.
            Send us a message and we'll get back to you.
          </p>

          <div className="mt-8 space-y-5">
            <div className="flex gap-4 rounded-xl bg-[#F9F9FA] p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xl">
                ✉
              </div>
              <div>
                <h3 className="font-bold">Email Support</h3>
                <p className="mt-1 text-sm text-[#696B79]">
                  support@styla.com
                </p>
              </div>
            </div>

            <div className="flex gap-4 rounded-xl bg-[#F9F9FA] p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xl">
                ☎
              </div>
              <div>
                <h3 className="font-bold">Phone Support</h3>
                <p className="mt-1 text-sm text-[#696B79]">
                  +91 XXXXX XXXXX
                </p>
                <p className="mt-1 text-xs text-[#696B79]">
                  Monday – Saturday, 9 AM – 6 PM
                </p>
              </div>
            </div>

            <div className="flex gap-4 rounded-xl bg-[#F9F9FA] p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xl">
                📍
              </div>
              <div>
                <h3 className="font-bold">Our Location</h3>
                <p className="mt-1 text-sm text-[#696B79]">
                  India
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-rose-100 p-5">
            <h3 className="font-bold">Need quick answers?</h3>
            <p className="mt-2 text-sm text-[#696B79]">
              Check our frequently asked questions for instant help.
            </p>
            <Link
              href="/faq"
              className="mt-4 inline-block text-sm font-bold text-[#FF3F6C] hover:underline"
            >
              Visit Help Center →
            </Link>
          </div>
        </div>

        {/* Contact form */}
        <div className="rounded-2xl border border-gray-100 p-6 shadow-sm md:col-span-3 md:p-9">
          <h2 className="text-2xl font-extrabold">
            Send Us a Message
          </h2>

          <p className="mt-2 text-sm text-[#696B79]">
            Fill out the form below and let us know how we can help.
          </p>

          {submitted && (
            <div
              role="status"
              className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700"
            >
              Thank you! Your message has been received. Reference: {submitted}
            </div>
          )}

          {error && (
            <p role="alert" className="mt-6 text-sm text-red-600">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#FF3F6C]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#FF3F6C]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Subject *
              </label>
              <select
                name="subject"
                value={form.subject}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FF3F6C]"
              >
                <option value="">Select a subject</option>
                <option value="Order Related">Order Related</option>
                <option value="Product Query">Product Query</option>
                <option value="Return & Refund">Return & Refund</option>
                <option value="Payment Issue">Payment Issue</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Your Message *
              </label>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows={5}
                required
                className="w-full resize-none rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#FF3F6C]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#FF3F6C] py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325e]"
            >
              {sending ? "SENDING..." : "SEND MESSAGE →"}
            </button>
          </form>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#F9F9FA] px-5 py-12 text-center">
        <h2 className="text-2xl font-extrabold">
          We're Always Happy to Help!
        </h2>
        <p className="mt-3 text-sm text-[#696B79]">
          Your shopping experience matters to us.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-[#FF3F6C] px-7 py-3 text-sm font-bold text-white hover:bg-[#e8325e]"
        >
          Continue Shopping
        </Link>
      </section>

      <Footer />
    </main>
  );
}
