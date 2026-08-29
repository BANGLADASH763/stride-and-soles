import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductCard } from "@/components/site/ProductCard";
import { QuickViewDialog } from "@/components/site/QuickViewDialog";
import {
  ALL_COLORS,
  ALL_SIZES,
  CATEGORIES,
  COLOR_SWATCH,
  productsQuery,
  type Product,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  description: string;
  initialQuery?: string;
  gender?: "men" | "women";
  category?: string;
  sortDefault?: "newest" | "price-asc" | "price-desc" | "rating";
};

export function ShopView({
  title,
  description,
  initialQuery = "",
  gender,
  category,
  sortDefault = "newest",
}: Props) {
  const { data, isLoading, isError } = useQuery(productsQuery);
  const [search, setSearch] = useState(initialQuery);
  const [categories, setCategories] = useState<string[]>(category ? [category] : []);
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(300);
  const [sort, setSort] = useState<string>(sortDefault);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);

  const products = useMemo(() => {
    let list = data ?? [];
    if (gender) list = list.filter((p) => p.gender === gender || p.gender === "unisex");
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    if (categories.length) list = list.filter((p) => categories.includes(p.category));
    if (sizes.length) list = list.filter((p) => p.sizes.some((s) => sizes.includes(s)));
    if (colors.length) list = list.filter((p) => p.colors.some((c) => colors.includes(c)));
    list = list.filter((p) => Number(p.price) <= maxPrice);

    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === "price-desc") sorted.sort((a, b) => Number(b.price) - Number(a.price));
    else if (sort === "rating") sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    else sorted.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return sorted;
  }, [data, gender, search, categories, sizes, colors, maxPrice, sort]);

  function toggle(list: string[], setList: (v: string[]) => void, value: string) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  return (
    <>
      <div className="border-b border-border bg-surface">
        <div className="container-page py-10 md:py-14">
          <h1>{title}</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
        </div>
      </div>

      <div className="container-page grid gap-8 py-10 lg:grid-cols-[260px_1fr]">
        <div className="lg:hidden">
          <Button variant="outline" onClick={() => setFiltersOpen((v) => !v)} aria-expanded={filtersOpen}>
            <SlidersHorizontal aria-hidden="true" />
            {filtersOpen ? "Hide filters" : "Show filters"}
          </Button>
        </div>

        <aside
          aria-label="Product filters"
          className={cn(
            "space-y-7 rounded-xl border border-border bg-card p-5 shadow-soft lg:block lg:h-fit lg:sticky lg:top-24",
            filtersOpen ? "block" : "hidden",
          )}
        >
          <div className="space-y-2">
            <label htmlFor="filter-search" className="text-sm font-semibold">
              Search
            </label>
            <Input
              id="filter-search"
              type="search"
              value={search}
              maxLength={80}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products"
            />
          </div>

          {!category ? (
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Category</legend>
              {CATEGORIES.map((c) => (
                <label key={c} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Checkbox
                    checked={categories.includes(c)}
                    onCheckedChange={() => toggle(categories, setCategories, c)}
                  />
                  {c}
                </label>
              ))}
            </fieldset>
          ) : null}

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Size</legend>
            <div className="flex flex-wrap gap-2">
              {ALL_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={sizes.includes(s)}
                  onClick={() => toggle(sizes, setSizes, s)}
                  className={cn(
                    "min-w-10 rounded-md border px-2 py-1.5 text-sm transition-colors",
                    sizes.includes(s)
                      ? "border-brand-blue bg-brand-blue text-brand-blue-foreground"
                      : "border-border hover:border-brand-blue",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Colour</legend>
            <div className="flex flex-wrap gap-2">
              {ALL_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={colors.includes(c)}
                  aria-label={c}
                  onClick={() => toggle(colors, setColors, c)}
                  className={cn(
                    "flex items-center gap-2 rounded-md border px-2 py-1.5 text-sm transition-colors",
                    colors.includes(c) ? "border-brand-blue" : "border-border hover:border-brand-blue",
                  )}
                >
                  <span
                    className="size-4 rounded-full border border-border"
                    style={{ backgroundColor: COLOR_SWATCH[c] }}
                  />
                  {c}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="space-y-3">
            <p className="text-sm font-semibold">Max price: ${maxPrice}</p>
            <Slider
              value={[maxPrice]}
              min={50}
              max={300}
              step={10}
              onValueChange={(v) => setMaxPrice(v[0] ?? 300)}
              aria-label="Maximum price"
            />
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              setSearch("");
              setCategories(category ? [category] : []);
              setSizes([]);
              setColors([]);
              setMaxPrice(300);
            }}
          >
            Clear filters
          </Button>
        </aside>

        <section aria-label="Products">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {isLoading ? "Loading products" : `${products.length} products`}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-sm text-muted-foreground">
                Sort by
              </label>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger id="sort" className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price-asc">Price: low to high</SelectItem>
                  <SelectItem value="price-desc">Price: high to low</SelectItem>
                  <SelectItem value="rating">Top rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isError ? (
            <p className="rounded-lg border border-border bg-card p-6 text-muted-foreground">
              Products could not be loaded. Please refresh the page.
            </p>
          ) : isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-96 rounded-xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <p className="rounded-lg border border-border bg-card p-6 text-muted-foreground">
              No products match these filters.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
              ))}
            </div>
          )}
        </section>
      </div>

      <QuickViewDialog product={quickView} onOpenChange={(open) => !open && setQuickView(null)} />
    </>
  );
}
