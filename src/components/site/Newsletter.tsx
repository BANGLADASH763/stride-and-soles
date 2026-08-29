import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

const emailSchema = z
  .string()
  .trim()
  .email({ message: "Enter a valid email address" })
  .max(255, { message: "Email must be less than 255 characters" });

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid email");
      return;
    }
    setPending(true);
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: parsed.data.toLowerCase() });
    setPending(false);
    if (error) {
      toast.error(
        error.code === "23505" ? "This email is already subscribed." : "Subscription failed. Try again.",
      );
      return;
    }
    setEmail("");
    toast.success("You are subscribed.");
  }

  return (
    <section className="bg-surface section-y" aria-labelledby="newsletter-heading">
      <div className="container-page">
        <div className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-6 text-center shadow-soft md:p-10">
          <h2 id="newsletter-heading" className="text-2xl md:text-3xl">
            Stay Updated
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            New releases, restocks and outlet news. One email a month, no more.
          </p>
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <Input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              placeholder="Email address"
              value={email}
              maxLength={255}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12"
              required
            />
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? "Subscribing..." : "Subscribe"}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
