import { useEffect, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { fetchProducts } from "@/lib/catalog";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

function AdminPage() {
  const { isAdmin, loading } = useAuth();
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    if (!loading && !isAdmin) return;
    void supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error) setOrders(data ?? []);
      });
  }, [isAdmin, loading]);

  if (loading) return <div className="container-page section-y"><p>Loading admin dashboard…</p></div>;
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="container-page section-y">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Admin</p>
        <h1 className="mt-3">Dashboard</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <StatCard label="Products" value={String(products.length)} />
        <StatCard label="Orders" value={String(orders.length)} />
        <StatCard label="Admin access" value="Enabled" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2>Recent orders</h2>
          <div className="mt-4 space-y-3">
            {orders.slice(0, 5).map((order) => (
              <div key={order.id} className="rounded-xl border border-border p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">#{order.order_number}</span>
                  <span className="text-sm text-muted-foreground">{order.order_status}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">${Number(order.total_amount).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2>Inventory snapshot</h2>
          <div className="mt-4 space-y-3">
            {products.slice(0, 5).map((product) => (
              <div key={product.id} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3">
                <span>{product.name}</span>
                <span className="text-sm text-muted-foreground">{product.stock} in stock</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}
