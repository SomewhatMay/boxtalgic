import type { Metadata } from "next";
import Checkout from "@/components/checkout/Checkout";

export const metadata: Metadata = { title: "Checkout · Boxstolgic" };

// Mock checkout (no Stripe): order summary, shipping + fake card form, in-page confirmation.
export default function CheckoutPage() {
  return <Checkout />;
}
