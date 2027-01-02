import ModuleNav from "../../components/shared/ModuleNav";

export default function Layout({ children }) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden md:flex-row dark:bg-gray-950 dark:text-gray-100">
      <ModuleNav group="super-admin" className="flex shrink-0 gap-1 overflow-auto border-gray-200 p-3 md:w-64 md:flex-col md:border-r dark:border-gray-800" />
      <div className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
    </div>
  );
}
