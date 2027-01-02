import Link from "next/link";
import { SCREEN_INDEX } from "../../lib/screenIndex";

export const metadata = { title: "Screen index" };

export default function ScreensPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6 dark:text-gray-100">
      <h1 className="text-2xl font-bold">PRD screen index</h1>
      {Object.entries(SCREEN_INDEX).map(([area, screens]) => (
        <section key={area}>
          <h2 className="mb-2 font-bold">{area}</h2>
          <ul className="grid gap-1 text-sm sm:grid-cols-2">
            {screens.map(([id, title, href, placeholder]) => (
              <li key={id}>
                {id}: {href ? <Link href={href} className="text-[#FF3F6C] underline">{title}</Link> : title}
                {placeholder && <span className="text-gray-500"> (placeholder)</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
