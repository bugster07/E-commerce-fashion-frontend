export default function EmptyState({ message = "Nothing to show yet.", children }) {
  return <div className="p-8 text-center text-sm text-gray-500">{message}{children}</div>;
}
