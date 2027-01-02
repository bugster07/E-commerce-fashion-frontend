import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Payment result" intro="Step 8 of 12 in store setup." pending links={[["Next step", "/onboarding/domain-setup-wizard"]]} />;
}
