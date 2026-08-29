import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/catalog";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

type Address = {
  full_name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

function CheckoutPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { cart, cartTotal, clearCart } = useStore();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [coupon, setCoupon] = useState("");
  const [address, setAddress] = useState<Address>({
    full_name: user?.user_metadata?.full_name ?? "",
    email: user?.email ?? "",
    phone: "",
    street: "",
    city: "",
    state: "",
    postal_code: "",
    country: "United States",
  });

  const discount = coupon.trim().toUpperCase() === "SAVE10" ? cartTotal * 0.1 : 0;
  const total = Math.max(0, cartTotal - discount);

  const steps = useMemo(
    () => [
      { id: 1, label: "Customer info" },
      { id: 2, label: "Shipping" },
      { id: 3, label: "Summary" },
      { id: 4, label: "Payment" },
      { id: 5, label: "Success" },
    ],
    [],
  );

  useEffect(() => {
    if (!loading && !user) {
      void navigate({ to: "/auth" });
    }
  }, [loading, navigate, user]);

  if (!cart.length && step < 5) {
    return (
      <div className="container-page section-y text-center">
        <h1>Your cart is empty</h1>
        <p className="mt-3 text-muted-foreground">Add products before checking out.</p>
        <Button asChild className="mt-6"><Link to="/shop">Shop now</Link></Button>
      </div>
    );
  }

  async function handlePlaceOrder() {
    if (!user) {
      toast.error("Please sign in before completing your order.");
      return;
    }

    const orderNumber = `SS-${Date.now().toString().slice(-8)}`;
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        total_amount: total,
        shipping_address: address,
        coupon_code: coupon || null,
        order_status: "Pending",
        payment_status: "Paid",
      })
      .select()
      .single();

    if (orderError || !order) {
      toast.error(orderError?.message ?? "Could not place order.");
      return;
    }

    const items = cart.map((line) => ({
      order_id: order.id,
      product_id: line.productId,
      product_name: line.name,
      quantity: line.quantity,
      selected_size: line.size,
      selected_color: line.color,
      unit_price: line.price,
    }));

    const { error: itemError } = await supabase.from("order_items").insert(items);
    if (itemError) {
      toast.error(itemError.message);
      return;
    }

    clearCart();
    setStep(5);
    toast.success("Order placed successfully.");
  }

  return (
    <div className="container-page section-y">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Checkout</p>
        <h1 className="mt-3">Complete your order</h1>
      </div>

      <div className="mb-8 flex flex-wrap gap-3">
        {steps.map((item) => (
          <div key={item.id} className={`rounded-full border px-3 py-1.5 text-sm ${step === item.id ? "border-brand-blue bg-brand-blue text-brand-blue-foreground" : "border-border bg-card text-muted-foreground"}`}>
            {item.label}
          </div>
        ))}
      </div>

      {step === 5 ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-10 text-center shadow-soft">
          <h2>Order confirmed</h2>
          <p className="mt-4 text-muted-foreground">Your order has been placed successfully and is now being processed.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild><Link to="/orders">View orders</Link></Button>
            <Button variant="outline" asChild><Link to="/shop">Continue shopping</Link></Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            {step === 1 && (
              <div className="space-y-4">
                <h2>Customer information</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="text-sm font-medium">Full name <Input value={address.full_name} onChange={(event) => setAddress({ ...address, full_name: event.target.value })} className="mt-1" /></label>
                  <label className="text-sm font-medium">Email <Input type="email" value={address.email} onChange={(event) => setAddress({ ...address, email: event.target.value })} className="mt-1" /></label>
                  <label className="text-sm font-medium md:col-span-2">Phone <Input value={address.phone} onChange={(event) => setAddress({ ...address, phone: event.target.value })} className="mt-1" /></label>
                </div>
                <div className="flex justify-end"><Button onClick={() => setStep(2)}>Continue</Button></div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2>Shipping address</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="text-sm font-medium md:col-span-2">Street <Input value={address.street} onChange={(event) => setAddress({ ...address, street: event.target.value })} className="mt-1" /></label>
                  <label className="text-sm font-medium">City <Input value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} className="mt-1" /></label>
                  <label className="text-sm font-medium">State <Input value={address.state} onChange={(event) => setAddress({ ...address, state: event.target.value })} className="mt-1" /></label>
                  <label className="text-sm font-medium">Postal code <Input value={address.postal_code} onChange={(event) => setAddress({ ...address, postal_code: event.target.value })} className="mt-1" /></label>
                  <label className="text-sm font-medium">Country <Input value={address.country} onChange={(event) => setAddress({ ...address, country: event.target.value })} className="mt-1" /></label>
                </div>
                <div className="flex justify-between"><Button variant="outline" onClick={() => setStep(1)}>Back</Button><Button onClick={() => setStep(3)}>Continue</Button></div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2>Order summary</h2>
                <div className="space-y-3">
                  {cart.map((line) => (
                    <div key={`${line.productId}-${line.size}-${line.color}`} className="flex items-center justify-between border-b border-border pb-3">
                      <div>
                        <p className="font-medium">{line.name}</p>
                        <p className="text-sm text-muted-foreground">{line.color} · {line.size} × {line.quantity}</p>
                      </div>
                      <span>{formatPrice(line.price * line.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between"><Button variant="outline" onClick={() => setStep(2)}>Back</Button><Button onClick={() => setStep(4)}>Continue</Button></div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2>Payment</h2>
                <div className="rounded-xl border border-border bg-surface p-4">
                  <p className="font-medium">Card details</p>
                  <div className="mt-4 space-y-3">
                    <Input placeholder="Card number" />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input placeholder="MM/YY" />
                      <Input placeholder="CVC" />
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input id="save-card" type="checkbox" className="h-4 w-4" />
                  <label htmlFor="save-card" className="text-sm text-muted-foreground">Save card details for next order</label>
                </div>
                <div className="flex justify-between"><Button variant="outline" onClick={() => setStep(3)}>Back</Button><Button onClick={handlePlaceOrder}>Place order</Button></div>
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <h2 className="text-xl font-semibold">Order summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
              <div className="flex justify-between"><span>Discount</span><span>-{formatPrice(discount)}</span></div>
              <div className="mt-4 border-t border-border pt-4 flex justify-between text-base font-semibold"><span>Total</span><span>{formatPrice(total)}</span></div>
            </div>

            <div className="mt-6 space-y-2">
              <label htmlFor="checkout-coupon" className="text-sm font-medium">Coupon code</label>
              <Input id="checkout-coupon" value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="SAVE10" />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
