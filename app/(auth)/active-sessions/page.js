import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Active sessions" intro="Devices signed in to your account." pending links={[["Change password", "/change-password"]]} />;
}
