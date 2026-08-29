import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/site/StarRating";
import { COLOR_SWATCH, formatPrice, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  onQuickView,
}: {
  product: Product;
  onQuickView?: (product: Product) => void;
}) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const inStock = product.stock > 0;
  const wished = isWishlisted(product.id);

  function handleAdd() {
    if (!inStock) return;
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0] ?? "",
      price: Number(product.price),
      size: product.sizes[0] ?? "One size",
      color: product.colors[0] ?? "Default",
      quantity: 1,
    });
    toast.success(`${product.name} added to cart`);
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-soft transition-shadow hover:shadow-lift">
      <div className="relative bg-surface">
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.images[0]}
            alt={product.name}
            width={900}
            height={900}
            loading="lazy"
            className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        {product.badge ? (
          <span className="absolute left-3 top-3 rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
            {product.badge}
          </span>
        ) : null}
        {!inStock ? (
          <span className="absolute left-3 bottom-3 rounded-md bg-foreground px-2 py-1 text-xs font-semibold text-background">
            Out of stock
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => {
            toggleWishlist(product.id);
            toast.success(wished ? "Removed from wishlist" : "Saved to wishlist");
          }}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-md border border-border bg-background transition-colors hover:border-primary"
        >
          <Heart className={cn("size-4", wished ? "fill-primary text-primary" : "text-muted-foreground")} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.category}</p>
          <h3 className="text-base font-semibold leading-snug">
            <Link
              to="/product/$slug"
              params={{ slug: product.slug }}
              className="transition-colors hover:text-brand-blue"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <StarRating rating={Number(product.rating)} count={product.review_count} />

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold">{formatPrice(Number(product.price))}</span>
          {product.compare_at_price ? (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(Number(product.compare_at_price))}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {product.sizes.slice(0, 6).map((size) => (
            <span
              key={size}
              className="rounded-md border border-border px-1.5 py-0.5 text-xs text-muted-foreground"
            >
              {size}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="sr-only">Available colours</span>
          {product.colors.map((color) => (
            <span
              key={color}
              title={color}
              className="size-4 rounded-full border border-border"
              style={{ backgroundColor: COLOR_SWATCH[color] ?? "#9CA3AF" }}
            />
          ))}
        </div>

        <div className="mt-auto flex gap-2 pt-2">
          <Button className="flex-1" onClick={handleAdd} disabled={!inStock}>
            <ShoppingCart aria-hidden="true" />
            {inStock ? "Add to Cart" : "Sold out"}
          </Button>
          {onQuickView ? (
            <Button
              variant="outline"
              size="icon"
              aria-label={`Quick view ${product.name}`}
              onClick={() => onQuickView(product)}
            >
              <Eye aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
