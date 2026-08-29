import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ShieldCheck, Sparkles, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Newsletter } from "@/components/site/Newsletter";
import { ProductCard } from "@/components/site/ProductCard";
import { fetchOutlets, fetchProducts, CATEGORY_IMAGES } from "@/lib/catalog";

export const Route = createFileRoute("/")({
  component: Index,
});

const FEATURED_CATEGORIES = [
  { name: "Running Shoes", slug: "/shop", description: "Speed, cushioning and support for daily miles." },
  { name: "Casual Shoes", slug: "/shop", description: "Easy everyday pairs for commuting and weekends." },
  { name: "Formal Shoes", slug: "/shop", description: "Sharp looks for workdays and dressier moments." },
  { name: "Sneakers", slug: "/shop", description: "Clean silhouettes with all-day comfort." },
];

const BENEFITS = [
  { title: "Free delivery", description: "On orders over $120 with tracked shipping.", icon: Truck },
  { title: "Easy returns", description: "30-day returns on unworn pairs and accessories.", icon: ShieldCheck },
  { title: "Expert support", description: "Advice from fit specialists and dedicated help.", icon: Users },
  { title: "Curated quality", description: "Premium materials tested for lasting wear.", icon: Sparkles },
];

function Index() {
  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });
  const { data: outlets = [] } = useQuery({
    queryKey: ["outlets"],
    queryFn: fetchOutlets,
  });

  const featured = products.filter((product) => product.is_featured).slice(0, 4);
  const newArrivals = [...products].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 4);
  const bestSellers = products.filter((product) => product.is_best_seller).slice(0, 4);
  const outletPreview = outlets.slice(0, 3);

  return (
    <div className="bg-background">
      <section className="container-page section-y pb-12 md:pb-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Comfort that moves with you</p>
            <h1 className="mt-4 max-w-xl">Everyday footwear built for work, movement and weekend plans.</h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Discover premium shoes designed with support, durability and effortless styling in mind.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/shop">Shop now</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/new-arrivals">New arrivals</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-8 text-sm text-muted-foreground">
              <div>
                <div className="text-2xl font-bold text-foreground">12k+</div>
                <div>happy customers</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">4.9/5</div>
                <div>average rating</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">30 days</div>
                <div>easy returns</div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {featured.slice(0, 4).map((product) => (
              <div key={product.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                <img src={product.images[0]} alt={product.name} className="aspect-[4/5] w-full object-cover" />
                <div className="space-y-2 p-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.category}</p>
                  <h3 className="text-lg font-semibold">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">${product.price}</span>
                    <Link to="/product/$slug" params={{ slug: product.slug }} className="text-sm font-medium text-brand-blue">
                      View details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="featured-categories" className="bg-surface py-16">
        <div className="container-page">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Shop by category</p>
              <h2 id="featured-categories">Featured categories</h2>
            </div>
            <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-brand-blue">
              Browse all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {FEATURED_CATEGORIES.map((category) => (
              <Link key={category.name} to="/shop" className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                <img src={CATEGORY_IMAGES[category.name] ?? "/images/p-running-1.jpg"} alt={category.name} className="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
                <div className="space-y-2 p-5">
                  <h3>{category.name}</h3>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page section-y">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Most loved</p>
            <h2>Featured products</h2>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-medium text-brand-blue">
            View collection <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        {productsLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-96 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="bg-surface py-16">
        <div className="container-page">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Fresh drops</p>
              <h2>New arrivals</h2>
            </div>
            <Link to="/new-arrivals" className="inline-flex items-center gap-2 text-sm font-medium text-brand-blue">
              See all <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="container-page section-y">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Best sellers</p>
            <h2>Top-rated essentials</h2>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="bg-surface py-16">
        <div className="container-page">
          <div className="mb-8 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Why shoppers choose us</p>
            <h2>Made for better daily wear</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {BENEFITS.map(({ title, description, icon: Icon }) => (
              <div key={title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <div className="mb-4 grid size-12 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page section-y">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Our story</p>
            <h2>Premium footwear with a practical point of view.</h2>
            <p className="mt-4 max-w-lg text-muted-foreground">
              Stride &amp; Sole helps people move through work, travel and everyday routines with footwear that balances comfort, quality and clean design.
            </p>
            <Button asChild className="mt-6">
              <Link to="/about">Learn more</Link>
            </Button>
          </div>
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <img src="/images/p-running-1.jpg" alt="Stride & Sole showroom" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <section className="bg-surface py-16">
        <div className="container-page">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Visit us</p>
              <h2>Nearby outlets</h2>
            </div>
            <Link to="/outlets" className="inline-flex items-center gap-2 text-sm font-medium text-brand-blue">
              See all locations <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {outletPreview.map((outlet) => (
              <div key={outlet.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <h3 className="text-lg font-semibold">{outlet.outlet_name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{outlet.address}</p>
                <p className="mt-2 text-sm text-muted-foreground">{outlet.opening_hours}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page section-y">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Customer reviews</p>
          <h2>What people are saying</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { name: "Maya T.", quote: "The fit is accurate, the support feels premium and the pair looks polished enough for both work and weekends." },
            { name: "Noah R.", quote: "I bought a pair for training and ended up wearing them daily. Great comfort and very durable." },
            { name: "Priya S.", quote: "Shipping was quick and customer support was very helpful with sizing. The quality is excellent." },
          ].map((review) => (
            <blockquote key={review.name} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <p className="text-base leading-7 text-foreground">“{review.quote}”</p>
              <footer className="mt-4 font-semibold text-brand-blue">{review.name}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      <Newsletter />

      <section id="contact" className="container-page section-y">
        <div className="grid gap-8 rounded-2xl border border-border bg-card p-6 shadow-soft lg:grid-cols-[0.9fr_1.1fr] lg:p-10">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Need help?</p>
            <h2>Talk to our team</h2>
            <p className="mt-4 text-muted-foreground">
              Ask about sizing, new arrivals or product recommendations. We usually reply within one business day.
            </p>
            <div className="mt-6 space-y-3 text-sm text-muted-foreground">
              <p>hello@strideandsole.com</p>
              <p>+1 (415) 555-0192</p>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium">First name</label>
                <input className="mt-1 h-11 w-full rounded-md border border-border bg-background px-3" placeholder="Your name" />
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <input className="mt-1 h-11 w-full rounded-md border border-border bg-background px-3" placeholder="you@example.com" />
              </div>
            </div>
            <div className="mt-4">
              <label className="text-sm font-medium">Message</label>
              <textarea className="mt-1 min-h-32 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="Tell us how we can help." />
            </div>
            <Button className="mt-4">Send message</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
