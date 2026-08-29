import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-3">
          <Link to="/" className="text-lg font-bold tracking-tight">
            Stride<span className="text-primary">&amp;</span>Sole
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            Quality footwear built for comfort, durability and everyday wear.
          </p>
          <div className="flex gap-2 pt-1">
            {[
              { Icon: Instagram, label: "Instagram" },
              { Icon: Facebook, label: "Facebook" },
              { Icon: Twitter, label: "X" },
              { Icon: Linkedin, label: "LinkedIn" },
            ].map(({ Icon, label }) => (
              <a
                key={label}
                href="https://example.com"
                aria-label={label}
                rel="noreferrer noopener"
                target="_blank"
                className="grid size-9 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:border-brand-blue hover:text-brand-blue"
              >
                <Icon className="size-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <FooterColumn
          title="Company"
          links={[
            { label: "About", to: "/about" },
            { label: "Careers", to: "/careers" },
            { label: "Blog", to: "/blog" },
          ]}
        />
        <FooterColumn
          title="Shop"
          links={[
            { label: "Men", to: "/men" },
            { label: "Women", to: "/women" },
            { label: "New Arrivals", to: "/new-arrivals" },
            { label: "Best Sellers", to: "/shop" },
          ]}
        />
        <FooterColumn
          title="Support"
          links={[
            { label: "Contact", to: "/contact" },
            { label: "FAQ", to: "/faq" },
            { label: "Returns Policy", to: "/returns-policy" },
            { label: "Shipping Policy", to: "/shipping-policy" },
          ]}
        />
        <FooterColumn
          title="Legal"
          links={[
            { label: "Privacy Policy", to: "/privacy-policy" },
            { label: "Terms & Conditions", to: "/terms" },
          ]}
        />
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Stride &amp; Sole. All rights reserved.</p>
          <p>Secure payments. Free returns within 30 days.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; to: string }[];
}) {
  return (
    <nav aria-label={title} className="space-y-3">
      <h2 className="text-sm font-semibold uppercase tracking-wide">{title}</h2>
      <ul className="space-y-2 text-sm">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              to={link.to}
              className="text-muted-foreground transition-colors hover:text-brand-blue"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
