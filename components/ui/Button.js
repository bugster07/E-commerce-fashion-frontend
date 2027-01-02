const styles = {
  primary: "bg-[#FF3F6C] text-white hover:opacity-90",
  secondary: "border border-gray-300 text-gray-800 dark:border-gray-600 dark:text-gray-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export default function Button({ variant = "primary", type = "button", className = "", ...props }) {
  return <button type={type} className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50 ${styles[variant]} ${className}`} {...props} />;
}
