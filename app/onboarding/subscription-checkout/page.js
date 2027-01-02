import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Subscription payment" intro="Step 7 of 12 in store setup." pending links={[["Next step", "/onboarding/subscription-payment-result"]]} />;
}
