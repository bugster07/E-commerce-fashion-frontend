
"use client";

import { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

const sections = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By accessing or using the Styla website, you agree to follow these Terms and Conditions. If you do not agree with any part of these terms, please discontinue using the website.",
  },
  {
    title: "2. Website Usage",
    content:
      "You agree to use Styla only for lawful purposes. You must not misuse the website, attempt unauthorized access, disrupt its functionality, or use it in a way that may harm other users or the platform.",
  },
  {
    title: "3. User Accounts",
    content:
      "Some features may require an account. You are responsible for providing accurate information and maintaining the confidentiality of your login credentials. You should notify the website administrator if you suspect unauthorized account activity.",
  },
  {
    title: "4. Products and Descriptions",
    content:
      "We aim to display product descriptions, images, prices and other details as accurately as possible. However, colours may appear differently depending on your device or screen settings. Product availability and displayed information may change without prior notice.",
  },
  {
    title: "5. Pricing and Payments",
    content:
      "Prices and applicable charges should be reviewed before placing an order. Any available payment methods, taxes, delivery charges and payment conditions will be displayed during checkout in the production version of the website.",
  },
  {
    title: "6. Orders and Confirmation",
    content:
      "Placing an order represents a purchase request. An order should be considered confirmed only after the production ordering system provides an appropriate confirmation. We reserve the right to review or cancel orders in accordance with applicable policies and laws.",
  },
  {
    title: "7. Shipping and Delivery",
    content:
      "Delivery availability, estimated timelines, shipping charges and delivery conditions will be communicated through the applicable shipping policy and checkout information. Please refer to our Shipping Policy for further details.",
  },
  {
    title: "8. Returns and Refunds",
    content:
      "Returns, exchanges, cancellations and refunds are subject to the applicable Return and Refund Policy. Please review that policy before making a purchase.",
  },
  {
    title: "9. Intellectual Property",
    content:
      "Website content, branding, logos, graphics, design elements and other materials may be protected by intellectual property laws. You may not reproduce, distribute or commercially use protected materials without appropriate authorization.",
  },
  {
    title: "10. Prohibited Activities",
    content:
      "You must not use the website to engage in fraudulent activity, upload harmful code, interfere with website operations, collect other users' information without permission or violate applicable laws.",
  },
  {
    title: "11. Third-Party Services and Links",
    content:
      "The website may contain links to third-party websites or services. Styla does not control external websites and is not responsible for their content, availability or privacy practices.",
  },
  {
    title: "12. Limitation of Liability",
    content:
      "To the extent permitted by applicable law, Styla will not be responsible for losses arising from unauthorized use, temporary website interruptions or reliance on inaccurate information. Nothing in these terms excludes liability that cannot legally be excluded.",
  },
  {
    title: "13. Changes to These Terms",
    content:
      "We may revise these Terms and Conditions when website features, business practices or legal requirements change. Updated terms will be published on this page. Continued use after changes take effect may constitute acceptance where permitted by law.",
  },
  {
    title: "14. Governing Law",
    content:
      "These terms should be interpreted in accordance with applicable laws in the jurisdiction where the business operates. The final production policy should specify the appropriate governing law and jurisdiction.",
  },
  {
    title: "15. Contact Us",
    content:
      "For questions about these Terms and Conditions, please visit our Contact Us page and use the available support details.",
  },
];

export default function TermsPage() {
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
          Please Read Carefully
        </span>

        <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
          Terms & Conditions
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#696B79] md:text-base">
          The terms that apply when you access and use the Styla website.
        </p>

        <p className="mt-5 text-xs font-medium text-[#696B79]">
          Effective date: 8 December 2026
        </p>
      </section>

      {/* Content */}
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
                    .getElementById(`terms-${index}`)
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

        {/* Terms */}
        <div className="min-w-0">
          <div className="mb-8 rounded-xl border border-[#FFE0E8] bg-[#FFFAFB] p-5">
            <div className="flex items-start gap-3">
              <span className="text-xl">📄</span>
              <div>
                <h2 className="text-sm font-extrabold">
                  Important information
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#696B79]">
                  These terms are a frontend project draft. Final business
                  details, consumer rights, payment conditions and legal
                  requirements must be reviewed before production use.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-9">
            {sections.map((section, index) => (
              <article
                id={`terms-${index}`}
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

          {/* Related Links */}
          <div className="mt-8 rounded-2xl bg-[#F5F5F6] p-6 md:p-8">
            <h2 className="text-lg font-extrabold">
              Need more information?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#696B79]">
              Explore our other policies or get in touch with our support team.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="/privacy"
                className="rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-bold transition hover:border-[#FF3F6C] hover:text-[#FF3F6C]"
              >
                Privacy Policy
              </a>

              <a
                href="/contact"
                className="rounded-lg bg-[#FF3F6C] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#e8325c]"
              >
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
