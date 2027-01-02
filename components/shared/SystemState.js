import Link from "next/link";

export default function SystemState({ title, message, href = "/", action = "Go to home" }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center dark:bg-gray-950 dark:text-gray-100">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="max-w-md text-sm text-gray-500">{message}</p>
      <Link href={href} className="mt-2 rounded-lg bg-[#FF3F6C] px-4 py-2 text-sm font-semibold text-white">{action}</Link>
    </main>
  );
}
