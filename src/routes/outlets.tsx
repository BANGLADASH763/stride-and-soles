import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { fetchOutlets } from "@/lib/catalog";

export const Route = createFileRoute("/outlets")({
  component: OutletsPage,
});

function OutletsPage() {
  const { data: outlets = [] } = useQuery({
    queryKey: ["outlets"],
    queryFn: fetchOutlets,
  });

  return (
    <div className="container-page section-y">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Find a store</p>
        <h1 className="mt-3">Our outlets</h1>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {outlets.map((outlet) => (
          <article key={outlet.id} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h3>{outlet.outlet_name}</h3>
            <p className="mt-2 text-muted-foreground">{outlet.address}</p>
            <p className="mt-3 text-sm text-muted-foreground">{outlet.opening_hours}</p>
            <p className="mt-3 text-sm text-muted-foreground">{outlet.phone}</p>
            {outlet.map_url ? (
              <a href={outlet.map_url} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-medium text-brand-blue">
                View on map
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
