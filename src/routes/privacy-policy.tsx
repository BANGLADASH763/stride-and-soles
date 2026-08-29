import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy-policy")({
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <div className="container-page section-y">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Privacy</p>
        <h1 className="mt-3">Privacy policy</h1>
        <div className="mt-6 space-y-4 text-muted-foreground">
          <p>Stride &amp; Sole respects your privacy and only uses your data to provide products, support, and account services you request.</p>
          <p>We may store order information, contact details, and account preferences so we can process orders, keep your account secure, and offer support when needed.</p>
          <p>We do not sell personal data. We may share information with trusted providers that help us run our store, including payment processing, shipping and customer support.</p>
          <p>By continuing to use our site, you agree to the use of cookies and related analytics needed to operate the storefront and improve customer experience.</p>
        </div>
      </div>
    </div>
  );
}
