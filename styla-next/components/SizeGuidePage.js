
"use client";

import { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const sizeData = {
  Men: {
    Clothing: {
      headers: ["Size", "Chest (in)", "Waist (in)", "Hip (in)"],
      rows: [
        ["S", "36–38", "30–32", "36–38"],
        ["M", "38–40", "32–34", "38–40"],
        ["L", "40–42", "34–36", "40–42"],
        ["XL", "42–44", "36–38", "42–44"],
        ["XXL", "44–46", "38–40", "44–46"],
      ],
    },
    Bottomwear: {
      headers: ["Size", "Waist (in)", "Hip (in)", "Length (in)"],
      rows: [
        ["28", "28", "36", "39"],
        ["30", "30", "38", "40"],
        ["32", "32", "40", "41"],
        ["34", "34", "42", "42"],
        ["36", "36", "44", "43"],
      ],
    },
  },
  Women: {
    Clothing: {
      headers: ["Size", "Bust (in)", "Waist (in)", "Hip (in)"],
      rows: [
        ["XS", "32", "26", "35"],
        ["S", "34", "28", "37"],
        ["M", "36", "30", "39"],
        ["L", "38", "32", "41"],
        ["XL", "40", "34", "43"],
        ["XXL", "42", "36", "45"],
      ],
    },
    Bottomwear: {
      headers: ["Size", "Waist (in)", "Hip (in)", "Length (in)"],
      rows: [
        ["XS", "26", "35", "38"],
        ["S", "28", "37", "39"],
        ["M", "30", "39", "40"],
        ["L", "32", "41", "41"],
        ["XL", "34", "43", "42"],
        ["XXL", "36", "45", "43"],
      ],
    },
  },
  Kids: {
    Clothing: {
      headers: ["Age", "Chest (in)", "Waist (in)", "Height (in)"],
      rows: [
        ["2–3 Y", "21", "20", "36"],
        ["3–4 Y", "22", "20.5", "39"],
        ["4–5 Y", "23", "21", "42"],
        ["5–6 Y", "24", "21.5", "45"],
        ["7–8 Y", "26", "22.5", "50"],
        ["9–10 Y", "28", "23.5", "55"],
      ],
    },
  },
  Footwear: {
    Shoes: {
      headers: ["India Size", "UK Size", "US Size", "Foot Length (cm)"],
      rows: [
        ["6", "6", "7", "24.5"],
        ["7", "7", "8", "25.4"],
        ["8", "8", "9", "26.2"],
        ["9", "9", "10", "27.1"],
        ["10", "10", "11", "27.9"],
        ["11", "11", "12", "28.8"],
      ],
    },
  },
};

const categories = Object.keys(sizeData);

const measurementTips = [
  {
    icon: "📏",
    title: "Chest / Bust",
    description:
      "Measure around the fullest part of your chest or bust. Keep the measuring tape level.",
  },
  {
    icon: "⭕",
    title: "Waist",
    description:
      "Measure around your natural waistline without pulling the tape too tightly.",
  },
  {
    icon: "↔️",
    title: "Hips",
    description:
      "Measure around the fullest part of your hips while keeping your feet together.",
  },
  {
    icon: "👟",
    title: "Foot Length",
    description:
      "Place your foot on paper, mark the heel and longest toe, then measure the distance.",
  },
];

export default function SizeGuidePage() {
  const [category, setCategory] = useState("Men");
  const [subCategory, setSubCategory] = useState("Clothing");
  const [unit, setUnit] = useState("in");

  const availableSubCategories = Object.keys(sizeData[category]);

  const currentSubCategory = availableSubCategories.includes(subCategory)
    ? subCategory
    : availableSubCategories[0];

  const currentData = sizeData[category][currentSubCategory];

  const isFootwear = category === "Footwear";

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
        <span className="inline-block rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
          Find Your Perfect Fit
        </span>

        <h1 className="mt-5 text-3xl font-extrabold md:text-5xl">
          Size Guide
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#696B79] md:text-base">
          Use our size charts and measurement tips to find a comfortable fit
          before placing your order.
        </p>
      </section>

      {/* Size Chart */}
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold md:text-3xl">
            Find Your Size
          </h2>

          <p className="mt-3 text-sm text-[#696B79]">
            Select a category to view its size chart.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => {
                setCategory(item);
                setSubCategory(Object.keys(sizeData[item])[0]);
              }}
              className={`rounded-full px-6 py-3 text-sm font-bold transition ${
                category === item
                  ? "bg-[#FF3F6C] text-white"
                  : "bg-[#F5F5F6] text-[#696B79] hover:bg-[#FFF0F4] hover:text-[#FF3F6C]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Subcategory and Units */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {availableSubCategories.map((item) => (
              <button
                key={item}
                onClick={() => setSubCategory(item)}
                className={`rounded-lg border px-4 py-2 text-xs font-bold transition ${
                  currentSubCategory === item
                    ? "border-[#FF3F6C] bg-[#FFF0F4] text-[#FF3F6C]"
                    : "border-gray-200 text-[#696B79] hover:border-[#FF3F6C]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {!isFootwear && (
            <div className="flex items-center gap-2 rounded-lg bg-[#F5F5F6] p-1">
              <button
                onClick={() => setUnit("in")}
                className={`rounded-md px-4 py-2 text-xs font-bold ${
                  unit === "in"
                    ? "bg-white text-[#FF3F6C] shadow-sm"
                    : "text-[#696B79]"
                }`}
              >
                Inches
              </button>

              <button
                onClick={() => setUnit("cm")}
                className={`rounded-md px-4 py-2 text-xs font-bold ${
                  unit === "cm"
                    ? "bg-white text-[#FF3F6C] shadow-sm"
                    : "text-[#696B79]"
                }`}
              >
                CM
              </button>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-100">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F5F5F6]">
                {currentData.headers.map((header, index) => (
                  <th
                    key={header}
                    className="px-5 py-4 text-xs font-extrabold text-[#282C3F]"
                  >
                    {header.replace("(in)", unit === "cm" ? "(cm)" : "(in)")}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {currentData.rows.map((row, rowIndex) => (
                <tr
                  key={row[0]}
                  className={`border-t border-gray-100 ${
                    rowIndex % 2 === 0 ? "bg-white" : "bg-[#FAFAFB]"
                  }`}
                >
                  {row.map((value, columnIndex) => {
                    const shouldConvert =
                      unit === "cm" &&
                      !isFootwear &&
                      columnIndex > 0;

                    const displayValue = shouldConvert
                      ? value.includes("–")
                        ? value
                            .split("–")
                            .map((part) =>
                              Math.round(Number(part) * 2.54)
                            )
                            .join("–")
                        : Math.round(Number(value) * 2.54)
                      : value;

                    return (
                      <td
                        key={`${row[0]}-${columnIndex}`}
                        className={`px-5 py-4 text-sm ${
                          columnIndex === 0
                            ? "font-extrabold text-[#FF3F6C]"
                            : "font-medium text-[#696B79]"
                        }`}
                      >
                        {displayValue}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs leading-6 text-[#9698A3]">
          These are sample reference measurements for the frontend design.
          Actual sizing may vary by brand, garment and product. Always check
          the individual product's size information before ordering.
        </p>
      </section>

      {/* How to Measure */}
      <section className="bg-[#F9F9FA] px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF3F6C]">
              Measurement Guide
            </span>

            <h2 className="mt-3 text-3xl font-extrabold">
              How to Measure Yourself
            </h2>

            <p className="mt-3 text-sm text-[#696B79]">
              Follow these simple tips for a better fit.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {measurementTips.map((tip) => (
              <div
                key={tip.title}
                className="rounded-2xl border border-gray-100 bg-white p-6"
              >
                <span className="text-3xl">{tip.icon}</span>

                <h3 className="mt-5 text-base font-extrabold">
                  {tip.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#696B79]">
                  {tip.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tips */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
        <div className="grid gap-8 rounded-3xl bg-[#FFF0F4] p-7 md:grid-cols-2 md:items-center md:p-12">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF3F6C]">
              Quick Tips
            </span>

            <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">
              A Better Fit Starts With the Right Measurements.
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#696B79]">
              For accurate measurements, use a flexible measuring tape and
              keep it comfortably fitted without pulling it too tight.
            </p>
          </div>

          <div className="space-y-4">
            {[
              "Measure over light clothing.",
              "Keep the measuring tape straight and level.",
              "If you're between sizes, check the product fit description.",
              "Compare measurements with the individual product chart.",
            ].map((tip) => (
              <div key={tip} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FF3F6C] text-xs font-bold text-white">
                  ✓
                </span>
                <p className="text-sm font-medium leading-6 text-[#696B79]">
                  {tip}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-16 md:px-8 md:pb-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-[#282C3F] px-6 py-12 text-center text-white">
          <h2 className="text-2xl font-extrabold md:text-3xl">
            Still Not Sure About Your Size?
          </h2>

          <p className="mt-3 text-sm text-gray-300">
            Reach out to our support team for assistance.
          </p>

          <a
            href="/contact"
            className="mt-6 inline-flex rounded-lg bg-[#FF3F6C] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#e8325c]"
          >
            Contact Us →
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
