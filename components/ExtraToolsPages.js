
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { PRODUCTS } from "../lib/data";
import { useCatalog } from "../lib/catalog";

const PINK = "#FF3F6C";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function PageShell({ eyebrow, title, description, children }) {
  const [wish, setWish] = useState([]);
  const [bagCount, setBagCount] = useState(0);

  useEffect(() => {
    try {
      setWish(JSON.parse(localStorage.getItem("styla_wish") || "[]"));

      const bag = JSON.parse(localStorage.getItem("styla_bag") || "{}");
      setBagCount(
        Object.values(bag).reduce(
          (sum, quantity) => sum + Number(quantity || 0),
          0
        )
      );
    } catch {}
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F8F9] text-[#282C3F]">
      <Navbar
        cat="All"
        setCat={() => {
          window.location.href = "/products";
        }}
        q=""
        setQ={() => {}}
        wishCount={wish.length}
        bagCount={bagCount}
        onBagClick={() => {
          window.location.href = "/cart";
        }}
        isDark={false}
        onThemeToggle={() => {}}
      />

      <header className="bg-gradient-to-br from-[#FFF0F4] via-white to-[#FCE8EE] px-4 py-12 text-center sm:py-16">
        <p className="text-[11px] font-extrabold uppercase tracking-[.25em] text-[#FF3F6C]">
          {eyebrow}
        </p>

        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
          {title}
        </h1>

        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[#696B79]">
          {description}
        </p>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-9 sm:px-6 sm:py-12">
        {children}
      </main>

      <Footer />
    </div>
  );
}

function ProductImage({ product }) {
  return product.image ? (
    <img
      src={product.image}
      alt={product.name}
      className="h-full w-full object-cover"
    />
  ) : (
    <div
      className={`grid h-full w-full place-items-center bg-gradient-to-br ${
        product.g || "from-pink-100 to-rose-200"
      } text-5xl`}
    >
      {product.e || "👕"}
    </div>
  );
}

/* ----------------------------------
   1. PRODUCT COMPARISON
---------------------------------- */

export function ProductComparisonPage() {
  const [selected, setSelected] = useState([]);
  const { products, loading, error } = useCatalog();

  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("styla_compare") || "[]");

      if (Array.isArray(ids)) {
        setSelected(ids.map(String));
      }
    } catch {}
  }, []);

  const chosen = selected
    .map((id) => products.find((p) => String(p.id) === id))
    .filter(Boolean);

  const add = (id) => {
    setSelected((old) => {
      const next = old.includes(String(id))
        ? old
        : old.length >= 4
          ? old
          : [...old, String(id)];

      localStorage.setItem("styla_compare", JSON.stringify(next));
      return next;
    });
  };

  const remove = (id) => {
    const next = selected.filter((x) => x !== String(id));

    setSelected(next);
    localStorage.setItem("styla_compare", JSON.stringify(next));
  };

  const clearComparison = () => {
    setSelected([]);
    localStorage.removeItem("styla_compare");
  };

  return (
    <PageShell
      eyebrow="Shop smarter"
      title="Compare Products"
      description="Compare prices, ratings and product details side by side before making your choice."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          Choose up to 4 products · {chosen.length}/4 selected
        </p>

        <button
          onClick={clearComparison}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-bold hover:border-[#FF3F6C]"
        >
          Clear comparison
        </button>
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="font-extrabold">Add products to compare</h2>
        {(loading || error) && (
          <p className="mt-2 text-sm text-gray-500">
            {loading ? "Loading products..." : error}
          </p>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const isAdded = selected.includes(String(p.id));

            return (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-xl border border-gray-100 p-3"
              >
                <div className="h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                  <ProductImage product={p} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold">{p.name}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {money(p.price)}
                  </p>
                </div>

                <button
                  disabled={isAdded || selected.length >= 4}
                  onClick={() => add(p.id)}
                  className="rounded-lg px-3 py-2 text-xs font-bold text-white disabled:bg-gray-200 disabled:text-gray-400"
                  style={{ background: isAdded ? "#9CA3AF" : PINK }}
                >
                  {isAdded ? "Added" : "Add"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {chosen.length > 0 ? (
        <section className="mt-7 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <tbody>
                <tr className="bg-[#FFF5F7]">
                  <th className="w-36 p-4 text-xs uppercase tracking-wider text-gray-500">
                    Product
                  </th>

                  {chosen.map((p) => (
                    <td key={p.id} className="w-52 p-4">
                      <div className="mb-3 h-36 overflow-hidden rounded-xl bg-gray-100">
                        <ProductImage product={p} />
                      </div>

                      <p className="font-bold">{p.name}</p>

                      <button
                        onClick={() => remove(p.id)}
                        className="mt-2 text-xs font-bold text-[#FF3F6C]"
                      >
                        Remove
                      </button>
                    </td>
                  ))}
                </tr>

                {[
                  ["Brand", (p) => p.brand],
                  ["Category", (p) => p.cat],
                  ["Price", (p) => money(p.price)],
                  ["MRP", (p) => money(p.mrp)],
                  [
                    "Discount",
                    (p) =>
                      `${Math.max(
                        0,
                        p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0
                      )}% off`,
                  ],
                  ["Rating", (p) => `★ ${p.rating || "—"}`],
                ].map(([label, get]) => (
                  <tr key={label} className="border-t border-gray-100">
                    <th className="bg-gray-50 p-4 text-xs font-bold text-gray-500">
                      {label}
                    </th>

                    {chosen.map((p) => (
                      <td key={p.id} className="p-4 font-semibold">
                        {get(p)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div className="mt-7 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <div className="text-4xl">⚖️</div>
          <p className="mt-3 font-bold">Your comparison is empty</p>
          <p className="mt-1 text-sm text-gray-500">
            Add products to compare them side by side.
          </p>
        </div>
      )}
    </PageShell>
  );
}

/* ----------------------------------
   2. OUTFIT BUILDER
---------------------------------- */

export function OutfitBuilderPage() {
  const groups = [
    {
      key: "top",
      label: "Topwear",
      cats: ["Men", "Women", "Kids"],
    },
    {
      key: "bottom",
      label: "Bottomwear",
      cats: ["Men", "Women", "Kids"],
    },
    {
      key: "shoes",
      label: "Footwear",
      cats: ["Footwear"],
    },
    {
      key: "accessory",
      label: "Accessories",
      cats: ["Accessories"],
    },
  ];

  const [outfit, setOutfit] = useState({});
  const [occasion, setOccasion] = useState("Everyday");
  const [saved, setSaved] = useState(false);

  const optionsFor = (group) =>
    PRODUCTS.filter(
      (p) =>
        group.cats.includes(p.cat) &&
        (group.key !== "top" ||
          /tee|shirt|kurta|hoodie|dress|scarf/i.test(p.name)) &&
        (group.key !== "bottom" ||
          /jeans|shorts|trouser|skirt/i.test(p.name))
    );

  const selected = groups
    .map((g) => ({
      ...g,
      product: PRODUCTS.find(
        (p) => String(p.id) === String(outfit[g.key])
      ),
    }))
    .filter((x) => x.product);

  const save = () => {
    localStorage.setItem(
      "styla_saved_outfit",
      JSON.stringify({
        occasion,
        outfit,
        createdAt: new Date().toISOString(),
      })
    );

    setSaved(true);
  };

  return (
    <PageShell
      eyebrow="Create your look"
      title="Outfit Builder"
      description="Mix and match pieces from the Styla collection and build a look for every occasion."
    >
      <div className="grid gap-7 lg:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <label className="text-xs font-extrabold uppercase tracking-wider text-gray-500">
              What's the occasion?
            </label>

            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FF3F6C]"
            >
              <option>Everyday</option>
              <option>Work / College</option>
              <option>Party</option>
              <option>Wedding / Festive</option>
              <option>Travel</option>
            </select>
          </div>

          {groups.map((g) => (
            <div
              key={g.key}
              className="rounded-2xl border border-gray-100 bg-white p-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-extrabold">{g.label}</h2>
                <span className="text-xs text-gray-400">
                  {outfit[g.key] ? "Selected" : "Optional"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {optionsFor(g).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setOutfit((o) => ({
                        ...o,
                        [g.key]: String(p.id),
                      }));
                      setSaved(false);
                    }}
                    className={`overflow-hidden rounded-xl border text-left transition ${
                      String(outfit[g.key]) === String(p.id)
                        ? "border-[#FF3F6C] ring-2 ring-pink-100"
                        : "border-gray-100 hover:border-pink-200"
                    }`}
                  >
                    <div className="h-32 bg-gray-100">
                      <ProductImage product={p} />
                    </div>

                    <div className="p-2.5">
                      <p className="line-clamp-1 text-xs font-bold">
                        {p.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {money(p.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>

        <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-5 lg:sticky lg:top-6">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF3F6C]">
            Your look
          </p>

          <h2 className="mt-1 text-xl font-black">{occasion} Edit</h2>

          <div className="mt-4 space-y-3">
            {groups.map((g) => {
              const p = PRODUCTS.find(
                (x) => String(x.id) === String(outfit[g.key])
              );

              return (
                <div
                  key={g.key}
                  className="flex items-center gap-3 rounded-xl bg-gray-50 p-2.5"
                >
                  <div className="h-16 w-14 overflow-hidden rounded-lg bg-gray-200">
                    {p ? (
                      <ProductImage product={p} />
                    ) : (
                      <div className="grid h-full place-items-center text-xl">
                        ＋
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase text-gray-400">
                      {g.label}
                    </p>
                    <p className="truncate text-xs font-bold">
                      {p?.name || "Choose an item"}
                    </p>
                    {p && (
                      <p className="text-xs text-gray-500">
                        {money(p.price)}
                      </p>
                    )}
                  </div>

                  {p && (
                    <button
                      onClick={() =>
                        setOutfit((o) => ({ ...o, [g.key]: "" }))
                      }
                      className="text-xs text-gray-400"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex justify-between border-t border-gray-100 pt-4 text-sm">
            <span className="font-bold">Estimated total</span>
            <strong>
              {money(
                selected.reduce((sum, x) => sum + x.product.price, 0)
              )}
            </strong>
          </div>

          <button
            onClick={save}
            disabled={!selected.length}
            className="mt-4 w-full rounded-xl py-3 text-sm font-bold text-white disabled:opacity-40"
            style={{ background: PINK }}
          >
            Save this outfit
          </button>

          {saved && (
            <p className="mt-2 text-center text-xs font-semibold text-green-600">
              Outfit saved in this browser.
            </p>
          )}
        </aside>
      </div>
    </PageShell>
  );
}

/* ----------------------------------
   3. STYLE QUIZ
---------------------------------- */

export function StyleQuizPage() {
  const questions = [
    {
      title: "What are you dressing for?",
      options: [
        "Everyday comfort",
        "College / work",
        "A special occasion",
        "A casual outing",
      ],
    },
    {
      title: "Which style feels most like you?",
      options: [
        "Minimal & clean",
        "Streetwear",
        "Classic & elegant",
        "Ethnic & traditional",
      ],
    },
    {
      title: "What matters most?",
      options: [
        "Comfort",
        "Trendy look",
        "Versatility",
        "Statement pieces",
      ],
    },
    {
      title: "Which category do you want to explore?",
      options: ["Men", "Women", "Kids", "Footwear & accessories"],
    },
  ];

  const [answers, setAnswers] = useState({});
  const [show, setShow] = useState(false);

  const category = answers[3] || "Women";

  const recommendations = useMemo(
    () =>
      PRODUCTS.filter((p) =>
        category === "Footwear & accessories"
          ? ["Footwear", "Accessories"].includes(p.cat)
          : p.cat === category
      ).slice(0, 4),
    [category]
  );

  return (
    <PageShell
      eyebrow="Find your fashion vibe"
      title="Discover Your Style"
      description="Answer a few quick questions and get a curated edit from the Styla collection."
    >
      <div className="mx-auto max-w-3xl space-y-5">
        {questions.map((q, i) => (
          <section
            key={q.title}
            className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#FFF0F4] text-xs font-black text-[#FF3F6C]">
                0{i + 1}
              </span>

              <h2 className="font-extrabold">{q.title}</h2>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setAnswers((a) => ({ ...a, [i]: opt }));
                    setShow(false);
                  }}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                    answers[i] === opt
                      ? "border-[#FF3F6C] bg-[#FFF3F6] text-[#D92E58]"
                      : "border-gray-200 hover:border-pink-300"
                  }`}
                >
                  {opt}
                  {answers[i] === opt && (
                    <span className="float-right">✓</span>
                  )}
                </button>
              ))}
            </div>
          </section>
        ))}

        <button
          disabled={Object.keys(answers).length !== 4}
          onClick={() => setShow(true)}
          className="w-full rounded-xl py-4 text-sm font-extrabold text-white disabled:opacity-40"
          style={{ background: PINK }}
        >
          Show my style edit
        </button>

        {show && (
          <section className="rounded-2xl border border-pink-100 bg-white p-5">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF3F6C]">
              Your curated edit
            </p>

            <h2 className="mt-2 text-2xl font-black">
              {answers[1]} · {answers[0]}
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              We picked a few pieces from {category} to get you started.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {recommendations.map((p) => (
                <Link
                  href={`/product/${p.id}`}
                  key={p.id}
                  className="overflow-hidden rounded-xl border border-gray-100"
                >
                  <div className="h-36 bg-gray-100">
                    <ProductImage product={p} />
                  </div>

                  <div className="p-2">
                    <p className="line-clamp-1 text-xs font-bold">
                      {p.name}
                    </p>
                    <p className="mt-1 text-xs">{money(p.price)}</p>
                  </div>
                </Link>
              ))}
            </div>

            <button
              onClick={() => {
                setAnswers({});
                setShow(false);
              }}
              className="mt-5 text-xs font-bold text-[#FF3F6C]"
            >
              Retake quiz
            </button>
          </section>
        )}
      </div>
    </PageShell>
  );
}

/* ----------------------------------
   4. ORDER INVOICE
---------------------------------- */

export function OrderInvoicePage() {
  const search = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem("styla_orders") || "[]");

      setOrders(Array.isArray(all) ? all : []);

      const requested = search.get("order");
      setSelected(requested || all[0]?.id || "");
    } catch {
      setOrders([]);
    }

    setReady(true);
  }, [search]);

  const order = orders.find(
    (o) => String(o.id) === String(selected)
  );

  const print = () => window.print();

  return (
    <PageShell
      eyebrow="Your purchase record"
      title="Order Invoice"
      description="View and print a clean invoice for an order saved in this browser."
    >
      {!ready ? (
        <p className="text-center text-sm text-gray-500">
          Loading orders…
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl bg-white p-10 text-center">
          <div className="text-4xl">🧾</div>

          <h2 className="mt-3 text-xl font-black">No orders found</h2>

          <p className="mt-2 text-sm text-gray-500">
            Place a demo order first. Your invoice will appear here.
          </p>

          <Link
            href="/products"
            className="mt-5 inline-flex rounded-xl px-5 py-3 text-sm font-bold text-white"
            style={{ background: PINK }}
          >
            Explore products
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-5 flex flex-wrap items-center gap-3 print:hidden">
            <label className="text-sm font-bold" htmlFor="invoice-order">
              Select order
            </label>

            <select
              id="invoice-order"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="min-w-64 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} · {new Date(o.date).toLocaleDateString("en-IN")}
                </option>
              ))}
            </select>

            <button
              onClick={print}
              disabled={!order}
              className="ml-auto rounded-xl px-5 py-3 text-sm font-bold text-white disabled:opacity-40"
              style={{ background: PINK }}
            >
              Print / Save PDF
            </button>
          </div>

          {order && (
            <article
              id="styla-invoice"
              className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-6 text-[#282C3F] shadow-sm sm:p-10"
            >
              <div className="flex flex-wrap justify-between gap-4 border-b border-gray-200 pb-6">
                <div>
                  <p className="text-3xl font-black tracking-tight">
                    STYLA<span style={{ color: PINK }}>.</span>
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Fashion that defines you.
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xl font-black">INVOICE</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Order #{order.id}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.date).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="grid gap-5 border-b border-gray-200 py-6 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                    Billed to
                  </p>

                  <p className="mt-2 text-sm font-bold">
                    {order.address?.name || "Customer"}
                  </p>

                  <p className="text-sm text-gray-600">
                    {[
                      order.address?.house,
                      order.address?.area,
                      order.address?.city,
                      order.address?.state,
                      order.address?.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>

                  <p className="text-sm text-gray-600">
                    {order.address?.phone || ""}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400">
                    Order status
                  </p>

                  <span className="mt-2 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                    {order.status || "Order Placed"}
                  </span>

                  <p className="mt-2 text-xs text-gray-500">
                    Payment: Not processed (demo order)
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto py-5">
                <table className="w-full min-w-[450px] text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-left text-[10px] uppercase tracking-wider text-gray-400">
                      <th className="pb-3">Item</th>
                      <th className="pb-3 text-center">Qty</th>
                      <th className="pb-3 text-right">Price</th>
                      <th className="pb-3 text-right">Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(order.items || []).map((item, i) => (
                      <tr
                        key={`${item.id}-${i}`}
                        className="border-b border-gray-100"
                      >
                        <td className="py-3 font-semibold">
                          {item.name}
                        </td>
                        <td className="py-3 text-center">
                          {item.quantity}
                        </td>
                        <td className="py-3 text-right">
                          {money(item.price)}
                        </td>
                        <td className="py-3 text-right font-bold">
                          {money(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="ml-auto max-w-xs space-y-2 border-t border-gray-200 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span>{money(order.subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Discount</span>
                  <span>− {money(order.discount)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-500">Delivery</span>
                  <span>{money(order.delivery)}</span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-black">
                  <span>Total</span>
                  <span>{money(order.total)}</span>
                </div>
              </div>

              <p className="mt-10 border-t border-gray-100 pt-5 text-center text-[10px] text-gray-400">
                This is a locally generated demo invoice, not a tax invoice.
                Thank you for shopping with Styla.
              </p>
            </article>
          )}
        </>
      )}

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }

          #styla-invoice,
          #styla-invoice * {
            visibility: visible !important;
          }

          #styla-invoice {
            position: absolute;
            inset: 0;
            width: 100%;
            max-width: none;
            border: 0;
            box-shadow: none;
          }

          header,
          nav,
          footer,
          main > div:first-child {
            display: none !important;
          }
        }
      `}</style>
    </PageShell>
  );
}

/* ----------------------------------
   5. COOKIE PREFERENCES
---------------------------------- */

export function CookiePreferencesPage() {
  const [prefs, setPrefs] = useState({
    necessary: true,
    analytics: false,
    personalization: false,
    marketing: false,
  });

  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const p = JSON.parse(
        localStorage.getItem("styla_cookie_preferences") || "null"
      );

      if (p) {
        setPrefs((v) => ({
          ...v,
          ...p,
          necessary: true,
        }));
      }
    } catch {}

    setLoaded(true);
  }, []);

  const save = () => {
    localStorage.setItem(
      "styla_cookie_preferences",
      JSON.stringify({
        ...prefs,
        necessary: true,
        updatedAt: new Date().toISOString(),
      })
    );

    setSaved(true);
  };

  const rows = [
    {
      key: "necessary",
      title: "Strictly necessary cookies",
      desc: "Required for core site functions such as cart and preference storage. These cannot be switched off.",
    },
    {
      key: "analytics",
      title: "Analytics cookies",
      desc: "Help understand how visitors use the demo storefront so the experience can be improved.",
    },
    {
      key: "personalization",
      title: "Personalization cookies",
      desc: "Remember preferences such as recently viewed items and style choices.",
    },
    {
      key: "marketing",
      title: "Marketing cookies",
      desc: "Used to tailor promotional content and measure campaign interactions.",
    },
  ];

  return (
    <PageShell
      eyebrow="Your privacy choices"
      title="Cookie Preferences"
      description="Choose which optional cookies and browser storage preferences you want to allow on this device."
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex items-start gap-3 border-b border-gray-100 pb-5">
          <span className="text-3xl">🍪</span>

          <div>
            <h2 className="font-extrabold">
              Manage your preferences
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Necessary storage is always active. You can change optional
              preferences at any time. This frontend demo stores your choices
              in this browser only.
            </p>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {rows.map((r) => (
            <div
              key={r.key}
              className="flex items-center justify-between gap-5 py-5"
            >
              <div>
                <h3 className="text-sm font-bold">{r.title}</h3>
                <p className="mt-1 max-w-xl text-xs leading-5 text-gray-500">
                  {r.desc}
                </p>
              </div>

              <button
                disabled={r.key === "necessary" || !loaded}
                role="switch"
                aria-checked={prefs[r.key]}
                onClick={() => {
                  setPrefs((p) => ({
                    ...p,
                    [r.key]: !p[r.key],
                  }));
                  setSaved(false);
                }}
                className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:cursor-not-allowed ${
                  prefs[r.key] ? "bg-[#FF3F6C]" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                    prefs[r.key] ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
          <button
            onClick={() => {
              setPrefs({
                necessary: true,
                analytics: false,
                personalization: false,
                marketing: false,
              });
              setSaved(false);
            }}
            className="text-xs font-bold text-gray-500 hover:text-[#FF3F6C]"
          >
            Reject optional
          </button>

          <button
            onClick={save}
            className="rounded-xl px-6 py-3 text-sm font-bold text-white"
            style={{ background: PINK }}
          >
            Save preferences
          </button>
        </div>

        {saved && (
          <p
            role="status"
            className="mt-4 text-center text-xs font-bold text-green-600"
          >
            Your preferences have been saved on this device.
          </p>
        )}
      </div>
    </PageShell>
  );
}

/* ----------------------------------
   6. PRODUCT CARE GUIDE
---------------------------------- */

export function ProductCareGuidePage() {
  const guides = [
    {
      category: "Cotton & everyday wear",
      icon: "👕",
      items: [
        "Wash inside out with similar colours.",
        "Use cold or lukewarm water and a mild detergent.",
        "Avoid over-drying; air dry when possible.",
        "Iron on the cotton setting and follow the garment label.",
      ],
    },
    {
      category: "Denim",
      icon: "👖",
      items: [
        "Wash denim less frequently to preserve colour.",
        "Turn inside out and use cold water.",
        "Avoid bleach and harsh detergents.",
        "Air dry and reshape while slightly damp.",
      ],
    },
    {
      category: "Delicate & embellished wear",
      icon: "✨",
      items: [
        "Check the care label before washing.",
        "Prefer gentle hand wash or professional dry cleaning when specified.",
        "Do not wring, twist or scrub embellishments.",
        "Store folded in a clean, dry place. Use a garment cover for special pieces.",
      ],
    },
    {
      category: "Knitwear & woollens",
      icon: "🧶",
      items: [
        "Use a gentle wool cycle or hand wash in cool water if the label permits.",
        "Never hang heavy knits while wet; dry flat to retain shape.",
        "Avoid high heat and tumble drying.",
        "Fold instead of hanging to prevent stretching.",
      ],
    },
    {
      category: "Footwear",
      icon: "👟",
      items: [
        "Remove surface dust after use with a soft brush.",
        "Spot clean with a material-appropriate cleaner.",
        "Do not soak leather or suede footwear.",
        "Allow shoes to air dry naturally, away from direct heat.",
      ],
    },
    {
      category: "Bags & accessories",
      icon: "👜",
      items: [
        "Wipe with a soft dry or slightly damp cloth as appropriate.",
        "Keep leather away from prolonged moisture and direct sunlight.",
        "Store bags stuffed lightly to help maintain their shape.",
        "Keep metal accessories dry and store separately to reduce scratches.",
      ],
    },
  ];

  const [query, setQuery] = useState("");
  const [active, setActive] = useState("All");

  const filtered = guides.filter(
    (g) =>
      (active === "All" || g.category === active) &&
      `${g.category} ${g.items.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase())
  );

  return (
    <PageShell
      eyebrow="Make your favourites last"
      title="Product Care Guide"
      description="Simple care tips to help your clothing, footwear and accessories look their best for longer."
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search care tips…"
            className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FF3F6C]"
          />

          <select
            value={active}
            onChange={(e) => setActive(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FF3F6C]"
          >
            <option>All</option>

            {guides.map((g) => (
              <option key={g.category}>{g.category}</option>
            ))}
          </select>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((g) => (
            <article
              key={g.category}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#FFF0F4] text-2xl">
                  {g.icon}
                </span>

                <h2 className="font-extrabold">{g.category}</h2>
              </div>

              <ul className="mt-4 space-y-3">
                {g.items.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-sm leading-6 text-gray-600"
                  >
                    <span className="mt-1 font-black text-[#FF3F6C]">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="rounded-xl bg-white p-8 text-center text-sm text-gray-500">
            No care tips found. Try another search.
          </p>
        )}

        <p className="mt-6 rounded-xl bg-[#FFF4F6] p-4 text-xs leading-5 text-[#8D5362]">
          Always follow the care instructions printed on the product label.
          Material blends, dyes and finishes may need special treatment.
        </p>
      </div>
    </PageShell>
  );
}
