
import Link from "next/link";

export default function AuthLayout({ children, title, subtitle, mode }) {
  return (
    <main className="min-h-screen bg-white">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Left: Fashion Visual */}
        <section className="relative hidden overflow-hidden bg-[#171923] lg:block">
          <img
            src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=90"
            alt="Fashion collection"
            className="absolute inset-0 h-full w-full object-cover opacity-75"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />

          <Link
            href="/"
            className="absolute left-12 top-10 text-3xl font-black tracking-tight text-white"
          >
            styla<span className="text-[#FF3F6C]">.</span>
          </Link>

          <div className="absolute bottom-16 left-12 right-12 text-white">
            <p className="mb-4 text-xs font-bold tracking-[0.3em] text-rose-300">
              STYLE STARTS HERE
            </p>
            <h2 className="max-w-lg text-5xl font-black leading-tight">
              Fashion that speaks your style.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/80">
              Discover the latest trends, explore your favourites and make
              every outfit your own.
            </p>
          </div>
        </section>

        {/* Right: Form */}
        <section className="flex min-h-screen flex-col px-6 py-8 sm:px-12 lg:px-16">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="text-2xl font-black tracking-tight text-[#282C3F] lg:hidden"
            >
              styla<span className="text-[#FF3F6C]">.</span>
            </Link>

            <Link
              href="/"
              className="ml-auto text-sm font-semibold text-gray-500 transition hover:text-[#FF3F6C]"
            >
              ← Back to store
            </Link>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
            <div className="mb-8">
              <p className="mb-3 text-xs font-extrabold tracking-[0.25em] text-[#FF3F6C]">
                {mode === "login" ? "WELCOME BACK" : "JOIN THE STYLA COMMUNITY"}
              </p>

              <h1 className="text-3xl font-black tracking-tight text-[#282C3F] sm:text-4xl">
                {title}
              </h1>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                {subtitle}
              </p>
            </div>

            {children}
          </div>

          <p className="pb-3 text-center text-xs text-gray-400">
            © {new Date().getFullYear()} Styla. All rights reserved.
          </p>
        </section>
      </div>
    </main>
  );
}
