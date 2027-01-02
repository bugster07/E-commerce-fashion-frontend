import EmptyState from "./EmptyState";

export default function DataTable({ columns, rows, rowKey = "id" }) {
  if (!rows.length) return <EmptyState />;
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className="w-full text-left text-sm dark:text-gray-200">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>{columns.map((c) => <th key={c.key} className="px-4 py-3">{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]} className="border-t border-gray-100 dark:border-gray-700">
              {columns.map((c) => <td key={c.key} className="px-4 py-3">{c.render ? c.render(row) : row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
