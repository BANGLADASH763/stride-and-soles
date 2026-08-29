import { createFileRoute } from "@tanstack/react-router";
import { ShopView } from "@/components/site/ShopView";

export const Route = createFileRoute("/women")({
  component: WomenPage,
});

function WomenPage() {
  return (
    <ShopView
      title="Women's footwear"
      description="Lightweight comfort, elevated everyday style and supportive designs for busy routines."
      gender="women"
    />
  );
}
