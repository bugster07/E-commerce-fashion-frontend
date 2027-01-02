"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "../lib/api";

// banners/, app-reviews/ and analytics/product-views/ are proposed endpoints.
// Until the backend adds them, public sections stay hidden and panels show an error.
const card = "rounded-xl border border-gray-200 bg-white p-4 text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100";
const input = "w-full rounded-lg border border-gray-200 bg-transparent px-3 py-2 text-sm dark:border-gray-700";
const btn = "rounded-lg bg-[#FF3F6C] px-4 py-2 text-sm font-bold text-white disabled:opacity-50";

function useList(path, options) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    apiRequest(path, options)
      .then((data) => {
        setItems(Array.isArray(data) ? data : data.results || []);
        setError("");
      })
      .catch((err) => setError(err.status === 404 ? "This feature is waiting for its backend API." : err.message));
  }, [path]);
  useEffect(load, [load]);
  return { items, error, setError, load };
}

export function HomeBanners() {
  const { items } = useList("banners/", { authenticated: false });
  if (!items.length) return null;
  return (
    <section className="mx-auto flex max-w-7xl snap-x gap-4 overflow-x-auto px-4 py-4">
      {items.map((b) => (
        <a key={b.id} href={b.link || "#"} className="w-full shrink-0 snap-center">
          <img src={b.image} alt={b.title} className="h-44 w-full rounded-2xl object-cover sm:h-72" />
        </a>
      ))}
    </section>
  );
}

export function AppReviews() {
  const { items, error, setError, load } = useList("app-reviews/", { authenticated: false });
  const [form, setForm] = useState({ rating: 5, comment: "" });
  const [loggedIn, setLoggedIn] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => setLoggedIn(!!localStorage.getItem("styla_access_token")), []);
  if (error && !items.length) return null;

  const submit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("app-reviews/", { method: "POST", body: form });
      setForm({ rating: 5, comment: "" });
      setSent(true);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="mx-auto max-w-7xl space-y-4 px-4 py-10">
      <h2 className="text-2xl font-extrabold dark:text-white">What our customers say</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {items.map((r) => (
          <article key={r.id} className={card}>
            <p className="text-amber-500">{"★".repeat(r.rating)}</p>
            <p className="my-2 text-sm">{r.comment}</p>
            <p className="text-xs text-gray-500">{r.customer_name}</p>
          </article>
        ))}
      </div>
      {loggedIn ? (
        <form onSubmit={submit} className="max-w-lg space-y-3">
          <select aria-label="Rating" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className={input}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
          </select>
          <textarea required minLength={10} aria-label="Your review" placeholder="Share your experience" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} className={input} />
          <button className={btn}>Submit review</button>
          {sent && <p className="text-sm text-green-600">Thank you for your review.</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </form>
      ) : (
        <Link href="/login" className="text-sm font-bold text-[#FF3F6C]">Log in to write a review</Link>
      )}
    </section>
  );
}

export function AdminManager({ type }) {
  const banners = type === "banners";
  const path = banners ? "admin/banners/" : "admin/app-reviews/";
  const { items, error, setError, load } = useList(path);
  const [busy, setBusy] = useState(false);

  const run = async (url, options) => {
    setBusy(true);
    try {
      await apiRequest(url, options);
      load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const add = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await run(path, { method: "POST", body: new FormData(form) })) form.reset();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{banners ? "Offer Banners" : "App Reviews"}</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {banners && (
        <form onSubmit={add} className={`${card} grid gap-3 sm:grid-cols-2`}>
          <input name="title" required placeholder="Title" aria-label="Title" className={input} />
          <input name="link" placeholder="Link, e.g. /offers" aria-label="Link" className={input} />
          <input name="image" type="file" accept="image/*" required aria-label="Banner image" className={input} />
          <button disabled={busy} className={btn}>Add banner</button>
        </form>
      )}
      {items.map((item) => (
        <div key={item.id} className={`${card} flex items-center justify-between gap-3`}>
          <p className="min-w-0 text-sm">{banners ? item.title : `${item.customer_name} (${item.rating}★): ${item.comment}`}</p>
          <div className="flex shrink-0 gap-3 text-sm font-bold">
            {!banners && (
              <button type="button" disabled={busy} onClick={() => run(`${path}${item.id}/`, { method: "PATCH", body: { is_pinned: !item.is_pinned } })}>
                {item.is_pinned ? "Unpin" : "Pin"}
              </button>
            )}
            <button type="button" disabled={busy} className="text-red-600" onClick={() => window.confirm("Delete this?") && run(`${path}${item.id}/`, { method: "DELETE" })}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductViews({ scope }) {
  const { items, error } = useList(`${scope}/analytics/product-views/`);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Product Visibility</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {[...items].sort((a, b) => b.view_count - a.view_count).map((p, i) => (
        <div key={p.product_id} className={`${card} flex justify-between text-sm`}>
          <span>{i + 1}. {p.product_name}</span>
          <span className="font-bold">{p.view_count} views</span>
        </div>
      ))}
    </div>
  );
}

export function SuperAdmin() {
  const { items, error } = useList("tenants/");
  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-4 p-6">
      <h1 className="text-2xl font-bold dark:text-white">Super Admin: Stores</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {items.map((t) => (
        <div key={t.id} className={`${card} flex justify-between text-sm`}>
          <span className="font-bold">{t.name}</span>
          <span>{t.status}</span>
        </div>
      ))}
    </main>
  );
}
