import { createFileRoute } from "@tanstack/react-router";
import { ShopView } from "@/components/site/ShopView";

export const Route = createFileRoute("/new-arrivals")({
  component: NewArrivalsPage,
});

function NewArrivalsPage() {
  return (
    <ShopView
      title="New arrivals"
      description="Fresh drops, new season favourites and limited-edition pairs worth pressing add to cart on."
      sortDefault="newest"
    />
  );
}
