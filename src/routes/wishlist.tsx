import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/ProductCard";
import { fetchProducts } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/wishlist")({
  component: WishlistPage,
});

function WishlistPage() {
  const { wishlist, toggleWishlist } = useStore();
  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const saved = products.filter((product) => wishlist.includes(product.id));

  return (
    <div className="container-page section-y">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1>Wishlist</h1>
          <p className="mt-2 text-muted-foreground">Your saved pairs and favourites.</p>
        </div>
        {saved.length ? (
          <Button variant="outline" onClick={() => wishlist.forEach((id) => toggleWishlist(id))}>
            Clear all
          </Button>
        ) : null}
      </div>

      {!saved.length ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-soft">
          <Heart className="mx-auto size-12 text-brand-blue" aria-hidden="true" />
          <h2 className="mt-4">No saved items yet</h2>
          <p className="mt-3 text-muted-foreground">Tap the heart on any pair to save it for later.</p>
          <Button asChild className="mt-6">
            <Link to="/shop">Browse products</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {saved.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
