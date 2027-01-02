import EmptyState from "../ui/EmptyState";

export default function ModuleScreen({ title }) {
  return (
    <section className="space-y-4 p-4 md:p-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">UI placeholder. Data and actions will be added when the API is available.</p>
      <div className="rounded-xl border border-gray-200 dark:border-gray-700">
        <EmptyState message="No records to show." />
      </div>
    </section>
  );
}
