import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/cart")({
  component: CartPage,
});

function CartPage() {
  const { cart, updateQuantity, removeLine, clearCart, cartTotal } = useStore();
  const [coupon, setCoupon] = useState("");
  const discount = coupon.trim().toUpperCase() === "SAVE10" ? cartTotal * 0.1 : 0;
  const total = Math.max(0, cartTotal - discount);

  const summaryItems = useMemo(
    () => [
      { label: "Subtotal", value: formatPrice(cartTotal) },
      { label: "Discount", value: `-${formatPrice(discount)}` },
      { label: "Total", value: formatPrice(total), strong: true },
    ],
    [cartTotal, discount, total],
  );

  if (!cart.length) {
    return (
      <div className="container-page section-y text-center">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-10 shadow-soft">
          <ShoppingBag className="mx-auto size-12 text-brand-blue" aria-hidden="true" />
          <h1 className="mt-4">Your cart is empty</h1>
          <p className="mt-3 text-muted-foreground">Add a few favourite pairs to get started.</p>
          <Button asChild className="mt-6">
            <Link to="/shop">Continue shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page section-y">
      <div className="mb-8">
        <h1>Your cart</h1>
        <p className="mt-2 text-muted-foreground">{cart.length} item{cart.length === 1 ? "" : "s"} ready for checkout.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          {cart.map((line) => (
            <div key={`${line.productId}-${line.size}-${line.color}`} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft sm:flex-row">
              <img src={line.image} alt={line.name} className="h-28 w-28 rounded-xl object-cover" />
              <div className="flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link to="/product/$slug" params={{ slug: line.slug }} className="text-lg font-semibold hover:text-brand-blue">
                      {line.name}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">{line.color} · {line.size}</p>
                  </div>
                  <button type="button" onClick={() => removeLine(`${line.productId}|${line.size}|${line.color}`)} className="rounded-md border border-border p-2 text-muted-foreground hover:text-destructive" aria-label={`Remove ${line.name}`}>
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center overflow-hidden rounded-md border border-border bg-background">
                    <button type="button" onClick={() => updateQuantity(`${line.productId}|${line.size}|${line.color}`, line.quantity - 1)} className="grid size-9 place-items-center hover:bg-surface" aria-label={`Decrease quantity for ${line.name}`}>
                      <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-10 text-center text-sm font-medium">{line.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(`${line.productId}|${line.size}|${line.color}`, line.quantity + 1)} className="grid size-9 place-items-center hover:bg-surface" aria-label={`Increase quantity for ${line.name}`}>
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="text-lg font-semibold">{formatPrice(line.price * line.quantity)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-xl font-semibold">Order summary</h2>
          <div className="mt-5 space-y-3">
            {summaryItems.map((item) => (
              <div key={item.label} className={`flex items-center justify-between ${item.strong ? "mt-4 pt-4 border-t border-border text-base font-semibold" : "text-sm text-muted-foreground"}`}>
                <span>{item.label}</span>
                <span>{item.value}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-2">
            <label htmlFor="coupon" className="text-sm font-medium">Coupon code</label>
            <div className="flex gap-2">
              <Input id="coupon" value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="SAVE10" />
            </div>
            <p className="text-xs text-muted-foreground">Try SAVE10 for 10% off.</p>
          </div>

          <div className="mt-6 flex gap-3">
            <Button asChild className="flex-1">
              <Link to="/checkout">Checkout</Link>
            </Button>
            <Button variant="outline" onClick={clearCart} className="flex-1">Clear cart</Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
