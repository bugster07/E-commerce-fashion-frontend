
"use client";

export default function Error({ error, reset }) {
  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-white px-4 py-12">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-3xl text-[#FF3F6C]">
          !
        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-[#282C3F]">
          Something went wrong
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#696B79]">
          We couldn't load this page properly. Please try again.
        </p>

        <button
          onClick={() => reset()}
          className="mt-7 rounded-xl bg-[#FF3F6C] px-8 py-3.5 text-sm font-bold text-white transition hover:bg-[#ed315d]"
        >
          Try Again
        </button>
      </div>
    </main>
  );
}
