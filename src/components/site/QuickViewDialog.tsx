import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { StarRating } from "@/components/site/StarRating";
import { COLOR_SWATCH, formatPrice, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function QuickViewDialog({
  product,
  onOpenChange,
}: {
  product: Product | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { addToCart } = useStore();
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");

  useEffect(() => {
    setSize(product?.sizes[0] ?? "");
    setColor(product?.colors[0] ?? "");
  }, [product]);

  if (!product) return null;

  return (
    <Dialog open={Boolean(product)} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 sm:grid-cols-2">
          <img
            src={product.images[0]}
            alt={product.name}
            width={900}
            height={900}
            loading="lazy"
            className="aspect-square w-full rounded-lg bg-surface object-cover"
          />
          <div className="space-y-4">
            <StarRating rating={Number(product.rating)} count={product.review_count} />
            <p className="text-2xl font-bold">{formatPrice(Number(product.price))}</p>
            <p className="text-sm text-muted-foreground">{product.description}</p>

            <div className="space-y-2">
              <p className="text-sm font-semibold">Size</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    aria-pressed={size === s}
                    className={cn(
                      "min-w-10 rounded-md border px-2 py-1.5 text-sm",
                      size === s
                        ? "border-brand-blue bg-brand-blue text-brand-blue-foreground"
                        : "border-border hover:border-brand-blue",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold">Colour</p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-pressed={color === c}
                    className={cn(
                      "flex items-center gap-2 rounded-md border px-2 py-1.5 text-sm",
                      color === c ? "border-brand-blue" : "border-border hover:border-brand-blue",
                    )}
                  >
                    <span
                      className="size-4 rounded-full border border-border"
                      style={{ backgroundColor: COLOR_SWATCH[c] ?? "#9CA3AF" }}
                    />
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                disabled={product.stock === 0}
                onClick={() => {
                  addToCart({
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    image: product.images[0] ?? "",
                    price: Number(product.price),
                    size: size || "One size",
                    color: color || "Default",
                    quantity: 1,
                  });
                  toast.success(`${product.name} added to cart`);
                  onOpenChange(false);
                }}
              >
                {product.stock === 0 ? "Sold out" : "Add to Cart"}
              </Button>
              <Button asChild variant="outlineBlue">
                <Link
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  onClick={() => onOpenChange(false)}
                >
                  View full details
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
