import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/orders")({
  component: OrdersPage,
});

type OrderRow = {
  id: string;
  order_number: string;
  created_at: string;
  total_amount: number;
  order_status: string;
  payment_status: string;
};

function OrdersPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<OrderRow[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      void navigate({ to: "/auth" });
      return;
    }

    if (!user) return;

    void supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error) setOrders((data ?? []) as OrderRow[]);
      });
  }, [loading, navigate, user]);

  if (loading) {
    return <div className="container-page section-y"><p>Loading orders…</p></div>;
  }

  return (
    <div className="container-page section-y">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Orders</p>
        <h1 className="mt-3">Your order history</h1>
      </div>

      {!orders.length ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-soft">
          <p className="text-muted-foreground">No orders yet. Start with a pair from the shop.</p>
          <Link to="/shop" className="mt-4 inline-block text-brand-blue">Continue shopping</Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-t border-border">
                  <td className="p-4 font-medium">#{order.order_number}</td>
                  <td className="p-4 text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</td>
                  <td className="p-4"><span className="rounded-full border border-border px-2 py-1 text-xs">{order.order_status}</span></td>
                  <td className="p-4 font-medium">${Number(order.total_amount).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
