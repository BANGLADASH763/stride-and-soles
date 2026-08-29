import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { fetchProducts } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/account")({
  component: AccountPage,
});

function AccountPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { wishlist } = useStore();
  const { data: products = [] } = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name ?? "");

  useEffect(() => {
    if (!loading && !user) {
      void navigate({ to: "/auth" });
    }
  }, [loading, navigate, user]);

  useEffect(() => {
    if (user?.user_metadata?.full_name) {
      setFullName(user.user_metadata.full_name);
    }
  }, [user]);

  async function handleSaveProfile() {
    if (!user) return;
    const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Profile updated.");
  }

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Signed out successfully.");
    await navigate({ to: "/" });
  }

  if (loading || !user) {
    return <div className="container-page section-y"><p>Loading account…</p></div>;
  }

  const saved = products.filter((product) => wishlist.includes(product.id));

  return (
    <div className="container-page section-y">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Account</p>
          <h1 className="mt-3">Welcome back, {user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "friend"}</h1>
        </div>
        <Button variant="outline" onClick={handleSignOut}>Sign out</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2>Profile</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="text-sm font-medium">Full name</label>
              <Input value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">Email</label>
              <Input value={user.email ?? ""} disabled className="mt-1" />
            </div>
            <Button onClick={handleSaveProfile}>Save changes</Button>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2>Saved wishlist</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {saved.length ? saved.slice(0, 4).map((product) => (
              <div key={product.id} className="rounded-xl border border-border p-3">
                <img src={product.images[0]} alt={product.name} className="h-32 w-full rounded-lg object-cover" />
                <p className="mt-3 font-medium">{product.name}</p>
                <Link to="/product/$slug" params={{ slug: product.slug }} className="mt-2 inline-block text-sm text-brand-blue">View product</Link>
              </div>
            )) : <p className="text-muted-foreground">No saved items yet.</p>}
          </div>
        </section>
      </div>

      <section className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h2>Order history</h2>
          <Link to="/orders" className="text-sm font-medium text-brand-blue">View all orders</Link>
        </div>
        <p className="mt-3 text-muted-foreground">Your recent orders will appear here once you place an order.</p>
      </section>
    </div>
  );
}
