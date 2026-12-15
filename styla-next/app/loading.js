
export default function Loading() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-white">
      <div className="text-center">
        <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-[#FF3F6C]" />

        <h2 className="mt-5 text-lg font-extrabold text-[#282C3F]">
          Loading Styla...
        </h2>

        <p className="mt-2 text-sm text-[#696B79]">
          Getting your fashion experience ready.
        </p>
      </div>
    </main>
  );
}
