import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Notification preferences" intro="Choose which updates you receive." pending links={[["Change password", "/change-password"]]} />;
}
