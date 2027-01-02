import ModuleNav from "../../../components/shared/ModuleNav";

export default function Layout({ children }) {
  return (
    <div className="space-y-5">
      <ModuleNav group="admin/builder" className="flex gap-1 overflow-x-auto pb-2" />
      {children}
    </div>
  );
}
