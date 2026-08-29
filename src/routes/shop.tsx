import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ShopView } from "@/components/site/ShopView";

const shopSearchSchema = z.object({
  q: z.string().optional(),
});

export const Route = createFileRoute("/shop")({
  validateSearch: shopSearchSchema,
  component: ShopPage,
});

function ShopPage() {
  const search = Route.useSearch();

  return (
    <ShopView
      title="Shop all footwear"
      description="Curated everyday essentials, performance favourites and standout styles for every day of the week."
      initialQuery={search.q ?? ""}
    />
  );
}
