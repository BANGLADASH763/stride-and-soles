import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Minus, Plus, ShieldCheck, ShoppingCart, Star, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/site/ProductCard";
import { StarRating } from "@/components/site/StarRating";
import { COLOR_SWATCH, fetchProductBySlug, fetchProducts, formatPrice } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/product/$slug")({
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { addToCart, toggleWishlist, isWishlisted, markViewed, recentlyViewed } = useStore();
  const { data: catalog = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });
  const { data: product, isLoading: isProductLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => fetchProductBySlug(slug),
  });

  const [selectedSize, setSelectedSize] = useState<string>("One size");
  const [selectedColor, setSelectedColor] = useState<string>("Default");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] ?? "One size");
      setSelectedColor(product.colors[0] ?? "Default");
      markViewed(product.id);
    }
  }, [product, markViewed]);

  const wished = product ? isWishlisted(product.id) : false;

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return catalog.filter((item) => item.category === product.category && item.slug !== product.slug).slice(0, 4);
  }, [catalog, product]);

  const recentlyViewedProducts = useMemo(() => {
    return catalog.filter((item) => recentlyViewed.includes(item.id) && item.slug !== slug).slice(0, 4);
  }, [catalog, recentlyViewed, slug]);

  if (isLoading || isProductLoading) {
    return (
      <div className="container-page py-12">
        <div className="grid animate-pulse gap-8 lg:grid-cols-2">
          <div className="h-[520px] rounded-2xl bg-muted" />
          <div className="space-y-4">
            <div className="h-6 w-32 rounded bg-muted" />
            <div className="h-10 w-2/3 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-4/5 rounded bg-muted" />
            <div className="h-12 w-1/3 rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-page py-16 text-center">
        <h1>Product not found</h1>
        <p className="mt-3 text-muted-foreground">This style may have moved or sold out.</p>
        <Button asChild className="mt-6">
          <Link to="/shop">Back to shop</Link>
        </Button>
      </div>
    );
  }

  const inStock = product.stock > 0;

  function handleAddToCart() {
    if (!inStock) return;
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.images[0] ?? "",
      price: Number(product.price),
      size: selectedSize,
      color: selectedColor,
      quantity,
    });
  }

  return (
    <div className="container-page py-10 md:py-12">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <img src={product.images[0]} alt={product.name} className="aspect-[4/4] w-full object-cover" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {product.images.slice(0, 3).map((image, index) => (
              <img key={`${product.id}-${index}`} src={image} alt={`${product.name} view ${index + 1}`} className="aspect-square w-full rounded-2xl border border-border object-cover" />
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">{product.category}</p>
          <h1 className="mt-3 text-3xl md:text-4xl">{product.name}</h1>
          <div className="mt-4 flex items-center gap-4">
            <StarRating rating={Number(product.rating)} count={product.review_count} />
            {product.badge ? (
              <span className="rounded-md bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">{product.badge}</span>
            ) : null}
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{formatPrice(Number(product.price))}</span>
            {product.compare_at_price ? (
              <span className="text-lg text-muted-foreground line-through">{formatPrice(Number(product.compare_at_price))}</span>
            ) : null}
          </div>

          <p className="mt-5 text-base text-muted-foreground">{product.description}</p>

          <div className="mt-8 space-y-5">
            <div>
              <p className="mb-2 text-sm font-semibold">Size</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={selectedSize === size}
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-md border px-3 py-2 text-sm ${selectedSize === size ? "border-brand-blue bg-brand-blue text-brand-blue-foreground" : "border-border bg-card hover:border-brand-blue"}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold">Colour</p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-pressed={selectedColor === color}
                    onClick={() => setSelectedColor(color)}
                    className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-sm ${selectedColor === color ? "border-brand-blue bg-brand-blue/5" : "border-border bg-card hover:border-brand-blue"}`}
                  >
                    <span className="size-4 rounded-full border border-border" style={{ backgroundColor: COLOR_SWATCH[color] ?? "#9CA3AF" }} />
                    {color}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center overflow-hidden rounded-md border border-border bg-card">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="grid size-10 place-items-center hover:bg-surface" aria-label="Decrease quantity">
                  <Minus className="size-4" aria-hidden="true" />
                </button>
                <span className="min-w-10 text-center text-sm font-medium">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => q + 1)} className="grid size-10 place-items-center hover:bg-surface" aria-label="Increase quantity">
                  <Plus className="size-4" aria-hidden="true" />
                </button>
              </div>
              <Button className="flex-1 md:flex-none" onClick={handleAddToCart} disabled={!inStock}>
                <ShoppingCart aria-hidden="true" />
                {inStock ? "Add to cart" : "Sold out"}
              </Button>
              <Button type="button" onClick={() => toggleWishlist(product.id)} variant="outline" aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}>
                <Heart className={wished ? "fill-primary text-primary" : ""} />
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground shadow-soft md:grid-cols-3">
            <div className="flex items-center gap-2"><Truck className="size-4 text-brand-blue" aria-hidden="true" /> Free delivery over $120</div>
            <div className="flex items-center gap-2"><ShieldCheck className="size-4 text-brand-blue" aria-hidden="true" /> 30-day returns</div>
            <div className="flex items-center gap-2"><Star className="size-4 text-brand-blue" aria-hidden="true" /> Verified quality</div>
          </div>
        </div>
      </div>

      <section className="mt-16">
        <div className="mb-6">
          <h2>Related products</h2>
        </div>
        {relatedProducts.length ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No related products available yet.</p>
        )}
      </section>

      {recentlyViewedProducts.length ? (
        <section className="mt-16">
          <div className="mb-6">
            <h2>Recently viewed</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {recentlyViewedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
