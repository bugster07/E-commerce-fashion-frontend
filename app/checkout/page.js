"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";

const FIELDS = [
  ["full_name", "Full name"], ["phone", "Phone"], ["address_line_1", "Address"],
  ["city", "City"], ["state", "State"], ["postal_code", "PIN code"],
];
const box = "rounded-xl border border-gray-200 p-5 dark:border-gray-700";
const btn = "rounded-lg bg-[#FF3F6C] px-5 py-3 text-sm font-bold text-white disabled:opacity-50";

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load payment window."));
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState({});
  const [addressId, setAddressId] = useState("");
  const [payment, setPayment] = useState("COD");
  const [methods, setMethods] = useState([]);
  const [methodId, setMethodId] = useState("");
  const [quote, setQuote] = useState(null);
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const orderKey = useRef("");
  const payKey = useRef("");

  const run = async (task) => {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (err) {
      if (err.status === 401) router.push("/login");
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const loadCheckout = async () => {
    const data = await apiRequest("checkout/");
    setInfo(data);
    const chosen = data.addresses.find((a) => a.is_default) || data.addresses[0];
    if (chosen) setAddressId(String(chosen.id));
  };

  useEffect(() => {
    run(loadCheckout);
  }, []);

  useEffect(() => {
    setMethods([]);
    setMethodId("");
    setQuote(null);
    if (!addressId) return;
    let active = true;

    apiRequest("shipping/available-methods/", {
      method: "POST",
      body: { address_id: Number(addressId), is_cod: payment === "COD" },
    })
      .then((data) => {
        if (!active) return;
        const list = (data.methods || []).filter(
          (m) => m.is_serviceable && (payment !== "COD" || m.cod_allowed)
        );
        setMethods(list);
        setMethodId(list[0]?.shipping_method_id || "");
        if (!list.length) setError(data.reason || "No delivery method for this address.");
      })
      .catch((err) => active && setError(err.message));

    return () => {
      active = false;
    };
  }, [addressId, payment]);

  const selection = {
    shipping_address_id: Number(addressId),
    shipping_method_id: methodId,
    payment_method: payment,
  };

  const saveAddress = (e) => {
    e.preventDefault();
    run(async () => {
      await apiRequest("accounts/addresses/", { method: "POST", body: form });
      setForm({});
      await loadCheckout();
    });
  };

  const review = () =>
    run(async () => {
      setQuote(await apiRequest("checkout/preview/", { method: "POST", body: selection }));
      orderKey.current = crypto.randomUUID();
    });

  const payOnline = async (placed) => {
    payKey.current = payKey.current || crypto.randomUUID();
    const pay = await apiRequest("payments/initiate/", {
      method: "POST",
      body: { order_id: placed.id, idempotency_key: payKey.current },
    });
    await loadRazorpay();
    new window.Razorpay({
      key: pay.key_id,
      order_id: pay.gateway_order_id,
      amount: pay.amount_minor,
      currency: pay.currency,
      name: "Styla",
      handler: (response) =>
        run(async () => {
          await apiRequest(`payments/${pay.payment_id}/verify/`, {
            method: "POST",
            body: {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            },
          });
          router.push(`/order-confirmation?order=${placed.id}`);
        }),
    }).open();
  };

  const placeOrder = () =>
    run(async () => {
      let placed = order;
      if (!placed) {
        placed = await apiRequest("orders/", {
          method: "POST",
          body: {
            ...selection,
            quotation_token: quote.quotation_token,
            idempotency_key: orderKey.current,
          },
        });
        setOrder(placed);
      }
      if (payment === "ONLINE") await payOnline(placed);
      else router.push(`/order-confirmation?order=${placed.id}`);
    });

  const money = quote?.financials;

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-5 px-5 py-10 text-[#282C3F] dark:text-gray-100">
      <h1 className="text-2xl font-extrabold">Checkout</h1>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {!info && !error && <p>Loading...</p>}

      {info && !info.checkout_eligible && !order && <p>{info.reason || "Your cart is not ready for checkout."}</p>}

      {info && (
        <>
          <section className={box}>
            <h2 className="mb-3 font-bold">Delivery address</h2>
            {info.addresses.map((a) => (
              <label key={a.id} className="mb-2 flex gap-2 text-sm">
                <input type="radio" checked={addressId === String(a.id)} disabled={!!order} onChange={() => setAddressId(String(a.id))} />
                {a.address_type}: {a.city}, {a.state} {a.postal_code}
              </label>
            ))}
            {!order && (
              <details open={!info.addresses.length}>
                <summary className="cursor-pointer text-sm font-semibold">Add new address</summary>
                <form onSubmit={saveAddress} className="mt-3 grid gap-3 sm:grid-cols-2">
                  {FIELDS.map(([name, label]) => (
                    <input key={name} required placeholder={label} aria-label={label} value={form[name] || ""} onChange={(e) => setForm({ ...form, [name]: e.target.value })} className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700 dark:bg-transparent" />
                  ))}
                  <button type="submit" disabled={busy} className={btn}>Save address</button>
                </form>
              </details>
            )}
          </section>

          <section className={box}>
            <h2 className="mb-3 font-bold">Payment and delivery</h2>
            {info.payment_capabilities.filter((p) => p.enabled).map((p) => (
              <label key={p.method} className="mr-5 text-sm">
                <input type="radio" checked={payment === p.method} disabled={!!order} onChange={() => setPayment(p.method)} /> {p.method === "COD" ? "Cash on delivery" : "Pay online"}
              </label>
            ))}
            {methods.map((m) => (
              <label key={m.shipping_method_id} className="mt-3 block text-sm">
                <input type="radio" checked={methodId === m.shipping_method_id} disabled={!!order} onChange={() => { setMethodId(m.shipping_method_id); setQuote(null); }} /> {m.shipping_method_name} (₹{m.total_shipping_cost})
              </label>
            ))}
          </section>

          {money && (
            <section className={`${box} space-y-1 text-sm`}>
              {quote.items.map((item) => (
                <p key={item.variant_id}>{item.product_name} × {item.quantity}: ₹{item.line_total}</p>
              ))}
              <p>Shipping: ₹{money.shipping_charge}</p>
              <p className="text-lg font-extrabold">Total: ₹{money.grand_total}</p>
            </section>
          )}

          {quote ? (
            <button type="button" disabled={busy} onClick={placeOrder} className={btn}>
              {order ? "Retry payment" : "Place order"}
            </button>
          ) : (
            <button type="button" disabled={busy || !methodId || !info.checkout_eligible} onClick={review} className={btn}>
              Review order
            </button>
          )}
        </>
      )}
    </main>
  );
}
