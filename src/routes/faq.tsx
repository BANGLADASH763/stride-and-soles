import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/faq")({
  component: FaqPage,
});

function FaqPage() {
  const items = [
    {
      question: "How do I choose the right size?",
      answer: "Use the product size guide on each item page and compare against your usual fit. If you are between sizes, we recommend the next bigger option for a more comfortable fit.",
    },
    {
      question: "Do you offer free returns?",
      answer: "Yes. Unworn items can be returned within 30 days for a refund or exchange, subject to our returns policy.",
    },
    {
      question: "How long does shipping take?",
      answer: "Standard shipments usually take 3–7 business days. Orders over $120 qualify for free delivery.",
    },
    {
      question: "Can I track my order?",
      answer: "Yes. Tracking details are emailed to the address used at checkout once the order has shipped.",
    },
  ];

  return (
    <div className="container-page section-y">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">FAQ</p>
        <h1 className="mt-3">Frequently asked questions</h1>
        <div className="mt-8 space-y-4">
          {items.map((item) => (
            <div key={item.question} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <h3>{item.question}</h3>
              <p className="mt-2 text-muted-foreground">{item.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
