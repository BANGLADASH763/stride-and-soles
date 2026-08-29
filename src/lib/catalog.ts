import { supabase } from "@/integrations/supabase/client";

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  gender: string;
  price: number;
  compare_at_price: number | null;
  stock: number;
  images: string[];
  sizes: string[];
  colors: string[];
  rating: number;
  review_count: number;
  badge: string | null;
  is_featured: boolean;
  is_best_seller: boolean;
  created_at: string;
};

export type Outlet = {
  id: string;
  outlet_name: string;
  address: string;
  phone: string;
  opening_hours: string;
  map_url: string;
  embed_url: string;
};

export const CATEGORIES = [
  "Running Shoes",
  "Casual Shoes",
  "Formal Shoes",
  "Sports Shoes",
  "Sneakers",
  "Limited Edition",
] as const;

export const CATEGORY_IMAGES: Record<string, string> = {
  "Running Shoes": "/images/p-running-1.jpg",
  "Casual Shoes": "/images/p-casual-1.jpg",
  "Formal Shoes": "/images/p-formal-1.jpg",
  "Sports Shoes": "/images/p-sports-1.jpg",
  Sneakers: "/images/p-sneaker-1.jpg",
  "Limited Edition": "/images/p-limited-1.jpg",
};

export const ALL_SIZES = ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"];
export const ALL_COLORS = ["Red", "Blue", "Black", "White", "Brown", "Grey"];

export const COLOR_SWATCH: Record<string, string> = {
  Red: "#D62828",
  Blue: "#1D4ED8",
  Black: "#1F2937",
  White: "#FFFFFF",
  Brown: "#8B5E3C",
  Grey: "#9CA3AF",
};

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return (data as Product) ?? null;
}

export async function fetchOutlets(): Promise<Outlet[]> {
  const { data, error } = await supabase
    .from("outlets")
    .select("*")
    .order("outlet_name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Outlet[];
}

export const productsQuery = {
  queryKey: ["products"],
  queryFn: fetchProducts,
};

export const outletsQuery = {
  queryKey: ["outlets"],
  queryFn: fetchOutlets,
};
