import { Suspense } from "react";
import OrdersPage from "../../components/OrdersPage";

export const metadata = {
  title: "My Orders | Styla",
  description: "View your Styla order history and order details.",
};

export default function Page() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading orders...</div>}>
      <OrdersPage />
    </Suspense>
  );
}