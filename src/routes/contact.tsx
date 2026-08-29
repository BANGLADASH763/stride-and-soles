import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

const contactSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Please enter a valid email"),
  subject: z.string().trim().min(2, "Please add a subject"),
  message: z.string().trim().min(10, "Please tell us a little more"),
});

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState({ full_name: "", email: "", subject: "", message: "" });
  const [pending, setPending] = useState(false);

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please fill the form correctly.");
      return;
    }

    setPending(true);
    const { error } = await supabase.from("contact_messages").insert(parsed.data);
    setPending(false);

    if (error) {
      toast.error("Could not send your message right now. Please try again.");
      return;
    }

    setForm({ full_name: "", email: "", subject: "", message: "" });
    toast.success("Your message has been sent.");
  }

  return (
    <div className="container-page section-y">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-blue">Contact</p>
          <h1 className="mt-3">We’re here to help.</h1>
          <p className="mt-4 text-muted-foreground">
            Whether you need style guidance, support with an order or help choosing the right fit, we’d love to hear from you.
          </p>
          <div className="mt-8 space-y-3 text-sm text-muted-foreground">
            <p>Email: hello@strideandsole.com</p>
            <p>Phone: +1 (415) 555-0192</p>
            <p>Hours: Mon–Fri, 9:00–18:00</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium">
              Full name
              <Input value={form.full_name} onChange={(event) => handleChange("full_name", event.target.value)} className="mt-1" placeholder="Your name" />
            </label>
            <label className="text-sm font-medium">
              Email
              <Input value={form.email} onChange={(event) => handleChange("email", event.target.value)} className="mt-1" type="email" placeholder="you@example.com" />
            </label>
          </div>
          <label className="mt-4 block text-sm font-medium">
            Subject
            <Input value={form.subject} onChange={(event) => handleChange("subject", event.target.value)} className="mt-1" placeholder="How can we help?" />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Message
            <textarea value={form.message} onChange={(event) => handleChange("message", event.target.value)} className="mt-1 min-h-32 w-full rounded-md border border-border bg-background px-3 py-2" placeholder="Tell us more..." />
          </label>
          <Button type="submit" className="mt-6" disabled={pending}>
            {pending ? "Sending..." : "Send message"}
          </Button>
        </form>
      </div>
    </div>
  );
}
