import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Choose a plan" intro="Step 5 of 12 in store setup." pending links={[["Next step", "/onboarding/trial-activation"]]} />;
}
