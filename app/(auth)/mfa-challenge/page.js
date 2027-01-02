import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Two-step verification" intro="An extra check when signing in." pending links={[["Change password", "/change-password"]]} />;
}
