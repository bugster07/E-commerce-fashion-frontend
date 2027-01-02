import Link from "next/link";

export default function PageShell({ title, intro, points = [], pending, links = [], children }) {
  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-5 px-5 py-12 dark:text-gray-100">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <p className="text-gray-600 dark:text-gray-300">{intro}</p>
      {points.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {points.map((p) => <li key={p} className="rounded-xl border border-gray-200 p-4 text-sm dark:border-gray-700">{p}</li>)}
        </ul>
      )}
      {pending && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">This step is not available yet.</p>}
      {children}
      <div className="flex flex-wrap gap-4">
        {links.map(([label, href]) => <Link key={href} href={href} className="text-sm font-bold text-[#FF3F6C]">{label}</Link>)}
      </div>
    </main>
  );
}
