import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

const emailSchema = z.object({
  email: z.string().trim().email("Please enter a valid email"),
});

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = emailSchema.safeParse({ email });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please enter a valid email.");
      return;
    }

    setPending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setPending(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Password reset email sent. Please check your inbox.");
    setEmail("");
  }

  return (
    <div className="container-page section-y">
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6 shadow-soft">
        <h1>Reset password</h1>
        <p className="mt-3 text-muted-foreground">Enter the email linked to your account and we’ll send a reset link.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Email</label>
            <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1" placeholder="you@example.com" />
          </div>
          <Button type="submit" className="w-full" disabled={pending}>{pending ? "Sending..." : "Send reset link"}</Button>
        </form>
        <div className="mt-5 text-center text-sm">
          <Link to="/auth" className="text-brand-blue">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
