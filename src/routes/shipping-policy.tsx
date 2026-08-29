import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/shipping-policy")({
  component: ShippingPolicyPage,
});

function ShippingPolicyPage() {
  return (
    <div className="container-page section-y">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Shipping</p>
        <h1 className="mt-3">Shipping policy</h1>
        <div className="mt-6 space-y-4 text-muted-foreground">
          <p>Orders are processed within 1–2 business days. Standard delivery typically arrives within 3–7 business days.</p>
          <p>Orders above $120 qualify for free delivery within the continental United States.</p>
          <p>Tracking information is sent to the email used at checkout when the order ships.</p>
          <p>Delivery times may vary based on destination, shipping partner and external delays.</p>
        </div>
      </div>
    </div>
  );
}
