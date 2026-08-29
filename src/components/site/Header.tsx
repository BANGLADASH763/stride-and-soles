import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Men", to: "/men" },
  { label: "Women", to: "/women" },
  { label: "New Arrivals", to: "/new-arrivals" },
  { label: "About Us", to: "/about" },
  { label: "Outlets", to: "/outlets" },
  { label: "Contact", to: "/contact" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const { cartCount, wishlist } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    setOpen(false);
    void navigate({ to: "/shop", search: { q: query.trim() || undefined } });
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-border bg-background transition-shadow",
        scrolled && "shadow-soft",
      )}
    >
      <div className="container-page flex h-16 items-center gap-4">
        <Link to="/" className="shrink-0 text-lg font-bold tracking-tight">
          Stride<span className="text-primary">&amp;</span>Sole
        </Link>

        <nav aria-label="Main" className="hidden flex-1 items-center gap-1 xl:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              activeProps={{ className: "text-brand-blue" }}
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:text-brand-blue"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <form
          onSubmit={submitSearch}
          role="search"
          className="ml-auto hidden w-56 items-center md:flex xl:w-64"
        >
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <div className="relative w-full">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="site-search"
              type="search"
              placeholder="Search shoes"
              value={query}
              maxLength={80}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 pl-9"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Button asChild variant="ghost" size="icon" aria-label="Wishlist">
            <Link to="/wishlist" className="relative">
              <Heart aria-hidden="true" />
              {wishlist.length > 0 ? <Badge value={wishlist.length} /> : null}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label="Cart">
            <Link to="/cart" className="relative">
              <ShoppingCart aria-hidden="true" />
              {cartCount > 0 ? <Badge value={cartCount} /> : null}
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label={user ? "Your account" : "Sign in"}>
            <Link to={user ? "/account" : "/auth"}>
              <User aria-hidden="true" />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-border bg-background xl:hidden">
          <div className="container-page space-y-3 py-4">
            <form onSubmit={submitSearch} role="search" className="md:hidden">
              <label htmlFor="mobile-search" className="sr-only">
                Search products
              </label>
              <Input
                id="mobile-search"
                type="search"
                placeholder="Search shoes"
                value={query}
                maxLength={80}
                onChange={(e) => setQuery(e.target.value)}
                className="h-11"
              />
            </form>
            <nav aria-label="Mobile" className="grid gap-1">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: item.to === "/" }}
                  activeProps={{ className: "text-brand-blue" }}
                  className="rounded-md px-2 py-2.5 text-sm font-medium hover:bg-surface"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}

function Badge({ value }: { value: number }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 grid min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-4 text-primary-foreground">
      {value}
    </span>
  );
}
