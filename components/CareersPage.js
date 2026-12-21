
"use client";

import Navbar from "./Navbar";
import Footer from "./Footer";

const benefits = [
  {
    icon: "🚀",
    title: "Grow With Us",
    description:
      "Explore new challenges, develop your skills and grow professionally.",
  },
  {
    icon: "💡",
    title: "Creative Environment",
    description:
      "Bring fresh ideas, experiment and contribute to meaningful projects.",
  },
  {
    icon: "🤝",
    title: "Collaborative Team",
    description:
      "Work with people who value teamwork, communication and shared success.",
  },
  {
    icon: "🌱",
    title: "Keep Learning",
    description:
      "Build your knowledge and discover new opportunities to improve.",
  },
];

const positions = [
  {
    title: "Frontend Developer",
    department: "Engineering",
    type: "Full-time",
    location: "Remote / Hybrid",
    description:
      "Help build responsive, accessible and engaging shopping experiences.",
  },
  {
    title: "UI/UX Designer",
    department: "Design",
    type: "Full-time",
    location: "Remote / Hybrid",
    description:
      "Create intuitive user experiences and modern visual interfaces.",
  },
  {
    title: "Digital Marketing Executive",
    department: "Marketing",
    type: "Full-time",
    location: "Remote / Hybrid",
    description:
      "Support brand campaigns, content strategy and digital growth.",
  },
];

export default function CareersPage() {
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
      <section className="relative overflow-hidden bg-[#FFF0F4] px-5 py-20 text-center md:py-28">
        <div className="mx-auto max-w-3xl">
          <span className="inline-block rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF3F6C]">
            Build Your Future With Styla
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
            Do Work That
            <span className="block text-[#FF3F6C]">
              Inspires You.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#696B79] md:text-base">
            We're always excited to connect with creative thinkers,
            problem-solvers and people who love building great experiences.
          </p>

          <a
            href="#openings"
            className="mt-8 inline-flex rounded-lg bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325c]"
          >
            Explore Opportunities
          </a>
        </div>

        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#FF3F6C]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-pink-300/30 blur-3xl" />
      </section>

      {/* Intro */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-24">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF3F6C]">
            Life at Styla
          </span>

          <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl">
            More Than Just
            <span className="text-[#FF3F6C]"> A Workplace.</span>
          </h2>

          <p className="mt-5 text-sm leading-8 text-[#696B79]">
            We believe great ideas come from curious minds and collaborative
            teams. At Styla, our goal is to create an environment where people
            can share ideas, learn from one another and contribute to building
            something meaningful.
          </p>

          <p className="mt-4 text-sm leading-8 text-[#696B79]">
            Whether you're passionate about technology, design, fashion or
            marketing, there's always room to bring your perspective.
          </p>
        </div>

        <div className="flex min-h-[280px] items-center justify-center rounded-3xl bg-gradient-to-br from-[#FFE1E9] via-[#FFF0F4] to-[#FCE7F3] p-10">
          <div className="text-center">
            <span className="text-7xl">✨</span>
            <h3 className="mt-5 text-2xl font-extrabold">
              Think. Create. Grow.
            </h3>
            <p className="mt-2 text-sm text-[#696B79]">
              Make every idea count.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-[#F9F9FA] px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF3F6C]">
              Why Join Us
            </span>

            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              A Place to Make an Impact
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#696B79]">
              Build skills, share ideas and be part of a team that values
              creativity and growth.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-gray-100 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="text-3xl">{item.icon}</span>

                <h3 className="mt-5 text-base font-extrabold">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#696B79]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section
        id="openings"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 md:px-8 md:py-24"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF3F6C]">
              Career Opportunities
            </span>

            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              Explore Open Roles
            </h2>

            <p className="mt-3 text-sm text-[#696B79]">
              Example roles for the Careers page design.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#FFF0F4] px-4 py-2 text-xs font-bold text-[#FF3F6C]">
            Demo Listings
          </span>
        </div>

        <div className="mt-10 space-y-4">
          {positions.map((job) => (
            <div
              key={job.title}
              className="flex flex-col gap-5 rounded-2xl border border-gray-100 p-6 transition hover:border-[#FFB8CA] hover:shadow-md md:flex-row md:items-center md:justify-between md:p-7"
            >
              <div>
                <h3 className="text-lg font-extrabold">
                  {job.title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  {[job.department, job.type, job.location].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#F5F5F6] px-3 py-1.5 text-xs font-semibold text-[#696B79]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="mt-4 max-w-2xl text-sm leading-6 text-[#696B79]">
                  {job.description}
                </p>
              </div>

              <a
                href="mailto:careers@styla.com?subject=Career%20Enquiry"
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#FF3F6C] px-6 py-3 text-sm font-bold text-[#FF3F6C] transition hover:bg-[#FF3F6C] hover:text-white"
              >
                Enquire Now →
              </a>
            </div>
          ))}
        </div>

        <p className="mt-5 text-xs leading-6 text-[#9698A3]">
          Note: These are sample listings for the frontend design. They do not
          represent verified vacancies. Replace them with actual openings
          before publishing.
        </p>
      </section>

      {/* Bottom CTA */}
      <section className="px-5 pb-16 md:px-8 md:pb-24">
        <div className="mx-auto max-w-7xl rounded-3xl bg-[#282C3F] px-6 py-14 text-center text-white md:px-12">
          <h2 className="text-3xl font-extrabold md:text-4xl">
            Don't See the Right Role?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-300">
            We'd still love to hear from you. Share your interests and
            introduce yourself to our team.
          </p>

          <a
            href="mailto:careers@styla.com?subject=General%20Career%20Enquiry"
            className="mt-7 inline-flex rounded-lg bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#e8325c]"
          >
            Get in Touch
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
