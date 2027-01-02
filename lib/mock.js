// Demo data for endpoints the backend does not have yet.
// Active only with NEXT_PUBLIC_DEMO=true. Stored in this browser only.
const seed = {
  banners: [],
  reviews: [{ id: 1, rating: 5, comment: "Demo review: easy to find what I wanted.", customer_name: "Demo customer", is_pinned: true }],
  views: {},
};
const read = () => ({ ...seed, ...JSON.parse(localStorage.getItem("demo_data") || "{}") });
const save = (db) => localStorage.setItem("demo_data", JSON.stringify(db));
const toDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const isMocked = (path) =>
  /^(admin\/)?(banners|app-reviews)\/|analytics\/product-views\/|catalog\/products\/[^/]+\/view\//.test(path);

export async function mockRequest(path, { method = "GET", body } = {}) {
  const db = read();
  const view = path.match(/^catalog\/products\/([^/]+)\/view\//);
  if (view) {
    db.views[view[1]] = (db.views[view[1]] || 0) + 1;
    save(db);
    return {};
  }
  if (path.includes("product-views")) {
    return Object.entries(db.views).map(([id, count]) => ({ product_id: id, product_name: `Product ${id}`, view_count: count }));
  }

  const key = path.includes("banners") ? "banners" : "reviews";
  const id = path.match(/\/([^/]+)\/$/)?.[1];
  if (method === "POST" && key === "banners") {
    db.banners.push({ id: Date.now(), title: body.get("title"), link: body.get("link"), image: await toDataUrl(body.get("image")) });
  } else if (method === "POST") {
    db.reviews.push({ id: Date.now(), ...body, customer_name: "You (demo)", is_pinned: false });
  } else if (method === "PATCH") {
    db.reviews = db.reviews.map((r) => (String(r.id) === id ? { ...r, ...body } : r));
  } else if (method === "DELETE") {
    db[key] = db[key].filter((item) => String(item.id) !== id);
  } else {
    return [...db[key]].sort((a, b) => Number(b.is_pinned || 0) - Number(a.is_pinned || 0));
  }
  save(db);
  return {};
}
