import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/returns-policy")({
  component: ReturnsPolicyPage,
});

function ReturnsPolicyPage() {
  return (
    <div className="container-page section-y">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Returns</p>
        <h1 className="mt-3">Returns policy</h1>
        <div className="mt-6 space-y-4 text-muted-foreground">
          <p>We offer 30-day returns on unworn products purchased directly through our store.</p>
          <p>Please retain your original packaging and contact our support team to start the return process.</p>
          <p>Returned items should be in saleable condition. Refunds are processed once the item is received and inspected.</p>
          <p>Some promotional or final sale items may be excluded where clearly stated at checkout.</p>
        </div>
      </div>
    </div>
  );
}
