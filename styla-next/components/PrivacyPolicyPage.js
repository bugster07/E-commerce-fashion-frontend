
"use client";

import { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const sections = [
  {
    title: "1. Introduction",
    content:
      "Welcome to Styla. Your privacy matters to us. This Privacy Policy explains how information may be handled when you browse or interact with the Styla website. Please read it carefully before using our services.",
  },
  {
    title: "2. Information We Handle",
    content:
      "Depending on the features you use, information may include your name, email address, phone number, delivery address, shopping preferences, wishlist items, cart details, order information and product reviews. The current frontend demo may store some of these details locally in your browser.",
  },
  {
    title: "3. How Information Is Used",
    content:
      "Information entered into the website may be used to display your profile, manage your shopping cart, save wishlist items, show order history, remember preferences and improve your browsing experience. These frontend demo features do not automatically submit information to a Styla backend.",
  },
  {
    title: "4. Browser Storage",
    content:
      "Styla's current frontend uses browser storage for certain demo features, such as cart items, wishlist items, profile details, addresses, order history, reviews, recent searches and display preferences. This information may remain on your device until you clear the relevant browser storage or website data.",
  },
  {
    title: "5. Cookies and Similar Technologies",
    content:
      "The website may use browser storage or similar technologies to remember preferences and support website functionality. The current frontend implementation should not be treated as a complete inventory of cookies or tracking technologies that a future production version may use.",
  },
  {
    title: "6. Data Sharing",
    content:
      "The current frontend demo does not establish that your locally stored information is shared with Styla or third parties. If payment gateways, delivery partners, analytics providers or other external services are integrated in the future, this policy should be updated to explain what information is shared and why.",
  },
  {
    title: "7. Data Security",
    content:
      "Please avoid entering sensitive personal or payment information into demo forms. Browser-based storage is not a substitute for secure server-side storage. Production services should implement appropriate security controls to protect personal information.",
  },
  {
    title: "8. Data Retention and Deletion",
    content:
      "Information saved by the current frontend demo may remain in your browser until you remove it. You can clear website data through your browser settings. Clearing browser data may also remove saved cart items, wishlist items, preferences and other locally stored information.",
  },
  {
    title: "9. Your Privacy Choices",
    content:
      "You can choose what information you enter into optional forms and can clear locally stored website data through your browser. Before using a production version of Styla, review its final privacy practices and available account or data deletion options.",
  },
  {
    title: "10. Children's Privacy",
    content:
      "Styla is not intended to knowingly collect personal information from children without appropriate consent. If a production service collects personal information, suitable age-related safeguards should be established.",
  },
  {
    title: "11. Changes to This Policy",
    content:
      "This Privacy Policy may be updated when website features, data practices or applicable requirements change. Any revised version should be published on this page with an updated effective date.",
  },
  {
    title: "12. Contact Us",
    content:
      "If you have questions about this Privacy Policy, contact the Styla support team using the contact details published on our Contact Us page.",
  },
];

export default function PrivacyPolicyPage() {
  const [activeSection, setActiveSection] = useState(0);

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
        <span className="mb-4 inline-block rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
          Your Privacy Matters
        </span>

        <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
          Privacy Policy
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#696B79] md:text-base">
          Learn how information and browser storage are handled while you
          explore Styla.
        </p>

        <p className="mt-5 text-xs font-medium text-[#696B79]">
          Effective date: 8 December 2026
        </p>
      </section>

      {/* Main Content */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-[280px_1fr] md:px-8 md:py-16">
        {/* Sidebar */}
        <aside className="h-fit rounded-2xl border border-gray-100 p-5 md:sticky md:top-24">
          <h2 className="mb-4 text-sm font-extrabold">
            On this page
          </h2>

          <div className="space-y-1">
            {sections.map((section, index) => (
              <button
                key={section.title}
                onClick={() => {
                  setActiveSection(index);
                  document
                    .getElementById(`privacy-${index}`)
                    ?.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    });
                }}
                className={`w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${
                  activeSection === index
                    ? "bg-[#FFF0F4] text-[#FF3F6C]"
                    : "text-[#696B79] hover:bg-gray-50 hover:text-[#282C3F]"
                }`}
              >
                {section.title}
              </button>
            ))}
          </div>
        </aside>

        {/* Policy Content */}
        <div className="min-w-0">
          <div className="mb-8 rounded-xl border border-[#FFE0E8] bg-[#FFFAFB] p-5">
            <div className="flex items-start gap-3">
              <span className="text-xl">🔒</span>
              <div>
                <h2 className="text-sm font-extrabold">
                  Your information, your choice
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#696B79]">
                  This page describes the current frontend demo's browser
                  storage behavior. It is not a statement that a production
                  backend or third-party data processing system is already
                  active.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-9">
            {sections.map((section, index) => (
              <article
                id={`privacy-${index}`}
                key={section.title}
                onMouseEnter={() => setActiveSection(index)}
                className="scroll-mt-28 border-b border-gray-100 pb-8 last:border-0"
              >
                <h2 className="text-lg font-extrabold md:text-xl">
                  {section.title}
                </h2>

                <p className="mt-3 text-sm leading-8 text-[#696B79] md:text-base">
                  {section.content}
                </p>
              </article>
            ))}
          </div>

          {/* Contact CTA */}
          <div className="mt-8 rounded-2xl bg-[#F5F5F6] p-6 md:p-8">
            <h2 className="text-lg font-extrabold">
              Have privacy-related questions?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#696B79]">
              Visit our Contact Us page to find the available support
              information.
            </p>

            <a
              href="/contact"
              className="mt-5 inline-flex rounded-lg bg-[#FF3F6C] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#e8325c]"
            >
              Contact Us
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
