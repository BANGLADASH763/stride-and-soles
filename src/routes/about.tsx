import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="container-page section-y">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">About us</p>
        <h1 className="mt-3">Thoughtful footwear for the everyday rhythm of life.</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Stride &amp; Sole began with a simple idea: everyday shoes should feel as good as they look. We combine premium materials, practical design and honest craftsmanship to create footwear you can wear from commute to weekend.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          { title: "Durability", text: "Built with quality leathers, resilient soles and carefully finished details." },
          { title: "Comfort", text: "Supportive details and cushioning for long days, city walks and quick errands." },
          { title: "Purposeful design", text: "Minimal silhouettes that feel polished and useful in more than one setting." },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h3>{item.title}</h3>
            <p className="mt-2 text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-border bg-surface p-8 shadow-soft">
        <h2>Our approach</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          We focus on fit, quality and simplicity. That means selecting premium materials, testing for comfort and making sure every pair works across the demands of real life. Whether you’re walking to the office, heading to the gym or starting the weekend early, the right pair should feel easy.
        </p>
      </div>
    </div>
  );
}
