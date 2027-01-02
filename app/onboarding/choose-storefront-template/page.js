import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Choose a template" intro="Step 4 of 12 in store setup." pending links={[["Next step", "/onboarding/choose-plan-term"]]} />;
}
