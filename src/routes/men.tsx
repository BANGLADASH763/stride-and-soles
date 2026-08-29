import { createFileRoute } from "@tanstack/react-router";
import { ShopView } from "@/components/site/ShopView";

export const Route = createFileRoute("/men")({
  component: MenPage,
});

function MenPage() {
  return (
    <ShopView
      title="Men's footwear"
      description="Performance runners, refined everyday pairs and versatile staples designed for movement."
      gender="men"
    />
  );
}
