import PageShell from "../../../components/shared/PageShell";

export default function Page() {
  return <PageShell title="Features" intro="What the commerce platform is designed to offer." points={["Product catalogue", "Cart and checkout", "Order management", "Seller marketplace"]} links={[["Contact us", "/contact"]]} />;
}
