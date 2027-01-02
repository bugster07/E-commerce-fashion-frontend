import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Security settings" intro="Manage two-step verification." pending links={[["Change password", "/change-password"]]} />;
}
