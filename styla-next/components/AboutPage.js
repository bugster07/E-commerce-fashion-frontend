
"use client";

import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";

const values = [
  {
    icon: "✦",
    title: "Style for Everyone",
    description:
      "Fashion should be accessible to everyone. We bring together styles for different tastes, occasions and lifestyles.",
  },
  {
    icon: "♡",
    title: "Customer First",
    description:
      "Your shopping experience matters. We focus on making fashion discovery simple, enjoyable and convenient.",
  },
  {
    icon: "✧",
    title: "Quality & Comfort",
    description:
      "We believe great fashion should look good and feel comfortable, too.",
  },
  {
    icon: "♧",
    title: "Constant Innovation",
    description:
      "We continuously explore new trends and ideas to make your online fashion journey better.",
  },
];

export default function AboutPage() {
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
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-orange-50 px-5 py-20 text-center">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-rose-200/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-orange-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <span className="rounded-full bg-white px-5 py-2 text-xs font-bold uppercase tracking-[3px] text-[#FF3F6C] shadow-sm">
            Discover Styla
          </span>

          <h1 className="mt-7 text-4xl font-extrabold leading-tight md:text-6xl">
            Fashion is More
            <br />
            Than Just <span className="text-[#FF3F6C]">Style.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-[#696B79] md:text-base">
            We believe fashion is a way to express who you are.
            Styla brings together style, comfort and inspiration
            to make every shopping experience special.
          </p>

          <Link
            href="/products"
            className="mt-8 inline-flex rounded-lg bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325e]"
          >
            EXPLORE COLLECTION →
          </Link>
        </div>
      </section>

      {/* Brand Story */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:px-10 md:py-20">
        <div>
          <span className="text-xs font-bold uppercase tracking-[3px] text-[#FF3F6C]">
            Our Story
          </span>

          <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl">
            Making Fashion
            <br />
            <span className="text-[#FF3F6C]">Feel Like You.</span>
          </h2>

          <p className="mt-6 text-sm leading-8 text-[#696B79]">
            Styla is an online fashion shopping experience designed
            to help people discover styles that match their
            personality and everyday needs.
          </p>

          <p className="mt-4 text-sm leading-8 text-[#696B79]">
            From everyday essentials to statement pieces, our goal
            is to make exploring fashion simple, inspiring and
            enjoyable.
          </p>

          <p className="mt-4 text-sm leading-8 text-[#696B79]">
            We want every visit to Styla to bring you closer to
            discovering a look that feels uniquely yours.
          </p>
        </div>

        <div className="relative">
          <div className="rounded-3xl bg-gradient-to-br from-rose-100 via-pink-50 to-orange-100 p-8 md:p-12">
            <div className="rounded-2xl bg-white p-8 text-center shadow-lg md:p-12">
              <p className="text-6xl font-black tracking-tight text-[#FF3F6C]">
                STYLA
              </p>
              <p className="mt-4 text-sm font-semibold tracking-[4px] text-[#282C3F]">
                DEFINE YOUR STYLE
              </p>
              <div className="mx-auto mt-7 h-1 w-16 rounded-full bg-[#FF3F6C]" />
              <p className="mt-6 text-sm leading-7 text-[#696B79]">
                Discover fashion. Express yourself.
                Make every moment stylish.
              </p>
            </div>
          </div>
          <div className="absolute -bottom-4 -right-3 rounded-xl bg-[#FF3F6C] px-5 py-3 text-sm font-bold text-white shadow-lg">
            Your Style, Your Story
          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-[#F9F9FA] px-5 py-16 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-2">
          <article className="rounded-2xl bg-white p-8 shadow-sm md:p-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-2xl text-[#FF3F6C]">
              ◈
            </div>
            <h2 className="mt-6 text-2xl font-extrabold">Our Mission</h2>
            <p className="mt-4 text-sm leading-8 text-[#696B79]">
              To create a convenient and inspiring online fashion
              destination where people can explore different styles,
              discover new trends and shop with confidence.
            </p>
          </article>

          <article className="rounded-2xl bg-white p-8 shadow-sm md:p-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-2xl text-[#FF3F6C]">
              ◎
            </div>
            <h2 className="mt-6 text-2xl font-extrabold">Our Vision</h2>
            <p className="mt-4 text-sm leading-8 text-[#696B79]">
              To build a fashion platform that inspires individuality,
              celebrates personal style and makes fashion discovery
              accessible and enjoyable for everyone.
            </p>
          </article>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-20">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[3px] text-[#FF3F6C]">
            What We Believe
          </span>
          <h2 className="mt-3 text-3xl font-extrabold">
            Our Core Values
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#696B79]">
            The ideas that shape the Styla shopping experience.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <article
              key={value.title}
              className="rounded-2xl border border-gray-100 p-7 transition hover:-translate-y-1 hover:border-rose-200 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-2xl text-[#FF3F6C]">
                {value.icon}
              </div>

              <h3 className="mt-6 text-lg font-extrabold">
                {value.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#696B79]">
                {value.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-5 mb-16 rounded-2xl bg-[#282C3F] px-6 py-14 text-center text-white md:mx-auto md:max-w-7xl">
        <h2 className="text-2xl font-extrabold md:text-3xl">
          Ready to Find Your Style?
        </h2>

        <p className="mt-3 text-sm text-gray-300">
          Explore our collections and discover something you love.
        </p>

        <Link
          href="/products"
          className="mt-7 inline-block rounded-lg bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325e]"
        >
          START SHOPPING →
        </Link>
      </section>

      <Footer />
    </main>
  );
}
