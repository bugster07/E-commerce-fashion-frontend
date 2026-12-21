
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-white px-4 py-16">
      <div className="max-w-lg text-center">
        <p className="text-8xl font-black tracking-tighter text-[#FF3F6C]">
          404
        </p>

        <h1 className="mt-5 text-3xl font-extrabold text-[#282C3F]">
          Oops! Page not found
        </h1>

        <p className="mt-4 text-sm leading-7 text-[#696B79]">
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back to fashion.
        </p>

        <Link
          href="/"
          className="mt-8 inline-block rounded-xl bg-[#FF3F6C] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#ed315d]"
        >
          Back to Homepage
        </Link>
      </div>
    </main>
  );
}
