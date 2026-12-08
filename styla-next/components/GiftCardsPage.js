
"use client";

import { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const giftCards = [
  {
    id: 1,
    name: "Pretty in Pink",
    amount: "₹1,000",
    gradient: "from-pink-500 to-rose-400",
    emoji: "🌸",
  },
  {
    id: 2,
    name: "Classic Elegance",
    amount: "₹2,000",
    gradient: "from-[#282C3F] to-[#555B78]",
    emoji: "✨",
  },
  {
    id: 3,
    name: "Golden Moments",
    amount: "₹5,000",
    gradient: "from-amber-500 to-orange-400",
    emoji: "🎀",
  },
  {
    id: 4,
    name: "Celebrate Style",
    amount: "₹3,000",
    gradient: "from-purple-500 to-fuchsia-400",
    emoji: "🎉",
  },
];

const amounts = [500, 1000, 2000, 3000, 5000];

export default function GiftCardsPage() {
  const [selected, setSelected] = useState(giftCards[0]);
  const [amount, setAmount] = useState(1000);
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(
    "A little gift to make your day more stylish!"
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!recipient.trim() || !sender.trim() || !email.trim()) {
      alert("Please fill in all required details.");
      return;
    }

    alert(
      "Gift card preview is ready! Payment and delivery are not connected yet."
    );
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
      <section className="bg-[#FFF0F4] px-5 py-16 text-center md:py-20">
        <span className="rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
          The Gift of Style
        </span>

        <h1 className="mt-6 text-3xl font-extrabold md:text-5xl">
          Give Them a Little <span className="text-[#FF3F6C]">Styla</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
          The perfect gift for someone who loves fashion.
          Let them choose something they truly love.
        </p>

        <a
          href="#choose-card"
          className="mt-7 inline-block rounded-lg bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325c]"
        >
          Explore Gift Cards →
        </a>
      </section>

      {/* Benefits */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-5 py-12 sm:grid-cols-3 md:px-8">
        {[
          ["🎁", "A Gift They'll Love", "Let them pick their favourite style."],
          ["💌", "Made Personal", "Add a name and a special message."],
          ["✨", "For Every Occasion", "Birthdays, celebrations and surprises."],
        ].map(([icon, title, description]) => (
          <div
            key={title}
            className="rounded-2xl bg-[#F8F8F9] p-6 text-center"
          >
            <span className="text-3xl">{icon}</span>
            <h3 className="mt-4 font-extrabold">{title}</h3>
            <p className="mt-2 text-xs leading-6 text-[#696B79]">
              {description}
            </p>
          </div>
        ))}
      </section>

      {/* Gift card designs */}
      <section id="choose-card" className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
            Pick Your Favourite
          </p>
          <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">
            Choose a Gift Card Design
          </h2>
          <p className="mt-3 text-sm text-[#696B79]">
            A thoughtful gift, wrapped in style.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {giftCards.map((card) => (
            <button
              key={card.id}
              onClick={() => {
                setSelected(card);
                setAmount(Number(card.amount.replace(/[₹,]/g, "")));
              }}
              className={`rounded-2xl border p-3 text-left transition ${
                selected.id === card.id
                  ? "border-[#FF3F6C] shadow-lg"
                  : "border-gray-100 hover:border-pink-200"
              }`}
            >
              <div
                className={`flex aspect-[1.55/1] flex-col justify-between rounded-xl bg-gradient-to-br ${card.gradient} p-5 text-white`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold tracking-widest">
                    STYLA
                  </span>
                  <span className="text-2xl">{card.emoji}</span>
                </div>

                <div>
                  <p className="text-xs opacity-80">GIFT CARD</p>
                  <p className="mt-1 text-2xl font-extrabold">
                    {card.amount}
                  </p>
                  <p className="mt-2 text-[10px] opacity-80">
                    A little something for you.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between px-2 py-4">
                <div>
                  <h3 className="text-sm font-extrabold">{card.name}</h3>
                  <p className="mt-1 text-xs text-[#9698A3]">
                    {card.amount}
                  </p>
                </div>

                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                    selected.id === card.id
                      ? "border-[#FF3F6C] bg-[#FF3F6C] text-white"
                      : "border-gray-300"
                  }`}
                >
                  {selected.id === card.id ? "✓" : ""}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Amount and form */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-2 md:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
            Make It Special
          </p>

          <h2 className="mt-3 text-2xl font-extrabold">
            Personalise Your Gift
          </h2>

          <p className="mt-2 text-sm text-[#696B79]">
            Choose the amount and add a personal message.
          </p>

          <h3 className="mt-8 text-sm font-extrabold">
            Select Gift Amount
          </h3>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {amounts.map((value) => (
              <button
                key={value}
                onClick={() => setAmount(value)}
                className={`rounded-xl border px-3 py-4 text-sm font-bold transition ${
                  amount === value
                    ? "border-[#FF3F6C] bg-[#FFF0F4] text-[#FF3F6C]"
                    : "border-gray-200 hover:border-pink-300"
                }`}
              >
                ₹{value.toLocaleString("en-IN")}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5">
            <div>
              <label className="mb-2 block text-xs font-bold">
                Recipient's Name *
              </label>
              <input
                required
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Enter recipient's name"
                className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:border-[#FF3F6C]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold">
                Recipient's Email *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:border-[#FF3F6C]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold">
                Your Name *
              </label>
              <input
                required
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:border-[#FF3F6C]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold">
                Personal Message
              </label>
              <textarea
                rows={4}
                maxLength={180}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a lovely message..."
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3.5 text-sm outline-none focus:border-[#FF3F6C]"
              />
              <p className="mt-1 text-right text-[10px] text-[#9698A3]">
                {message.length}/180
              </p>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#FF3F6C] py-4 text-sm font-bold text-white transition hover:bg-[#e8325c]"
            >
              Preview Gift Card →
            </button>
          </form>
        </div>

        {/* Live Preview */}
        <div className="h-fit rounded-3xl bg-[#F8F8F9] p-5 md:sticky md:top-8 md:p-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
              Your Gift Preview
            </p>
            <h3 className="mt-2 text-xl font-extrabold">
              A Gift Made With Love
            </h3>
          </div>

          <div
            className={`mt-7 flex aspect-[1.45/1] flex-col justify-between rounded-2xl bg-gradient-to-br ${selected.gradient} p-6 text-white shadow-xl md:p-8`}
          >
            <div className="flex items-center justify-between">
              <span className="text-lg font-extrabold tracking-widest">
                STYLA
              </span>
              <span className="text-3xl">{selected.emoji}</span>
            </div>

            <div>
              <p className="text-xs tracking-widest opacity-80">
                GIFT CARD
              </p>
              <p className="mt-2 text-4xl font-extrabold">
                ₹{amount.toLocaleString("en-IN")}
              </p>
              <p className="mt-2 text-xs opacity-80">
                The Gift of Style
              </p>
            </div>
          </div>

          <div className="mt-7 rounded-2xl bg-white p-5">
            <p className="text-xs text-[#9698A3]">TO</p>
            <h3 className="mt-1 text-lg font-extrabold">
              {recipient || "Recipient's Name"}
            </h3>

            <div className="my-4 border-t border-dashed border-gray-200" />

            <p className="text-xs text-[#9698A3]">FROM</p>
            <p className="mt-1 text-sm font-bold">
              {sender || "Your Name"}
            </p>

            <p className="mt-5 text-xs font-bold text-[#FF3F6C]">
              YOUR MESSAGE
            </p>
            <p className="mt-2 text-sm leading-6 text-[#696B79]">
              {message || "Your personal message will appear here."}
            </p>
          </div>

          <p className="mt-5 text-center text-[10px] leading-5 text-[#9698A3]">
            Preview only. Gift card purchase and email delivery
            are not connected yet.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
