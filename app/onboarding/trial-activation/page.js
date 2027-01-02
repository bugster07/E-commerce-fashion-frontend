import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Start your trial" intro="Step 6 of 12 in store setup." pending links={[["Next step", "/onboarding/subscription-checkout"]]} />;
}
