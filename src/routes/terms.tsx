import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="container-page section-y">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Terms</p>
        <h1 className="mt-3">Terms &amp; conditions</h1>
        <div className="mt-6 space-y-4 text-muted-foreground">
          <p>By placing an order with Stride &amp; Sole, you agree to provide accurate account and shipping details.</p>
          <p>All product descriptions and pricing are provided in good faith. We reserve the right to correct pricing or availability errors.</p>
          <p>Orders are subject to stock availability and may be cancelled or postponed if an item is unavailable.</p>
          <p>We aim to provide secure, reliable service, but final delivery depends on third-party shipping partners and courier networks.</p>
        </div>
      </div>
    </div>
  );
}
