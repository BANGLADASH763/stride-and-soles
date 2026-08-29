
-- ROLES
CREATE TYPE public.app_role AS ENUM ('admin','customer');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "own roles read" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.email)
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'customer')
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- PRODUCTS
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  category text NOT NULL,
  gender text NOT NULL DEFAULT 'unisex',
  price numeric(10,2) NOT NULL,
  compare_at_price numeric(10,2),
  stock integer NOT NULL DEFAULT 0,
  images text[] NOT NULL DEFAULT '{}',
  sizes text[] NOT NULL DEFAULT '{}',
  colors text[] NOT NULL DEFAULT '{}',
  rating numeric(2,1) NOT NULL DEFAULT 0,
  review_count integer NOT NULL DEFAULT 0,
  badge text,
  is_featured boolean NOT NULL DEFAULT false,
  is_best_seller boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "products public read" ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "products admin write" ON public.products FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- ORDERS
CREATE SEQUENCE public.order_number_seq START 1001;
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  order_number text NOT NULL UNIQUE DEFAULT ('ORD-' || nextval('public.order_number_seq')),
  total_amount numeric(10,2) NOT NULL,
  order_status text NOT NULL DEFAULT 'Pending',
  payment_status text NOT NULL DEFAULT 'Pending',
  shipping_address jsonb NOT NULL DEFAULT '{}'::jsonb,
  coupon_code text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orders own read" ON public.orders FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "orders own insert" ON public.orders FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "orders admin update" ON public.orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  selected_size text,
  selected_color text,
  unit_price numeric(10,2) NOT NULL
);
GRANT SELECT, INSERT ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "order items own read" ON public.order_items FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));
CREATE POLICY "order items own insert" ON public.order_items FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid()));

-- REVIEWS
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  author_name text NOT NULL DEFAULT 'Customer',
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text text NOT NULL DEFAULT '',
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews public read" ON public.reviews FOR SELECT TO anon, authenticated USING (is_approved OR user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "reviews own insert" ON public.reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "reviews own update" ON public.reviews FOR UPDATE TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin')) WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "reviews delete" ON public.reviews FOR DELETE TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));

-- OUTLETS
CREATE TABLE public.outlets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  outlet_name text NOT NULL,
  address text NOT NULL,
  phone text NOT NULL,
  opening_hours text NOT NULL,
  map_url text NOT NULL DEFAULT '',
  embed_url text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.outlets TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.outlets TO authenticated;
GRANT ALL ON public.outlets TO service_role;
ALTER TABLE public.outlets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "outlets public read" ON public.outlets FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "outlets admin write" ON public.outlets FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- NEWSLETTER
CREATE TABLE public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  subscribed_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.newsletter_subscribers TO anon, authenticated;
GRANT SELECT, DELETE ON public.newsletter_subscribers TO authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "newsletter anyone subscribe" ON public.newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "newsletter admin read" ON public.newsletter_subscribers FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "newsletter admin delete" ON public.newsletter_subscribers FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- CONTACT
CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contact anyone insert" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "contact admin read" ON public.contact_messages FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "contact admin update" ON public.contact_messages FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- COUPONS
CREATE TABLE public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_percent integer NOT NULL CHECK (discount_percent BETWEEN 1 AND 90),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.coupons TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.coupons TO authenticated;
GRANT ALL ON public.coupons TO service_role;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "coupons public read active" ON public.coupons FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY "coupons admin write" ON public.coupons FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- SEED PRODUCTS
INSERT INTO public.products (name, slug, description, category, gender, price, compare_at_price, stock, images, sizes, colors, rating, review_count, badge, is_featured, is_best_seller) VALUES
('Stride Pro Runner','stride-pro-runner','A lightweight daily trainer with responsive cushioning and a breathable knit upper built for long-distance comfort.','Running Shoes','men',129.00,159.00,42,ARRAY['/images/p-running-1.jpg'],ARRAY['39','40','41','42','43','44'],ARRAY['Red','White','Black'],4.7,128,'Sale',true,true),
('Aero Lite Trainer','aero-lite-trainer','Featherweight running shoe with a foam midsole that returns energy on every step.','Running Shoes','women',115.00,NULL,30,ARRAY['/images/p-running-2.jpg'],ARRAY['36','37','38','39','40'],ARRAY['Blue','White'],4.5,86,NULL,true,true),
('Everyday Canvas Low','everyday-canvas-low','Clean canvas silhouette that pairs with everything in your wardrobe.','Casual Shoes','unisex',69.00,NULL,64,ARRAY['/images/p-casual-1.jpg'],ARRAY['38','39','40','41','42','43'],ARRAY['White','Black'],4.3,54,NULL,true,false),
('Harbor Suede Slip-On','harbor-suede-slip-on','Soft suede slip-on with a cushioned footbed for relaxed weekends.','Casual Shoes','women',79.00,99.00,28,ARRAY['/images/p-casual-2.jpg'],ARRAY['36','37','38','39','40'],ARRAY['Blue','Grey'],4.4,41,'Sale',false,true),
('Meridian Oxford','meridian-oxford','Full-grain leather oxford with a hand-finished sole for formal occasions.','Formal Shoes','men',189.00,NULL,18,ARRAY['/images/p-formal-1.jpg'],ARRAY['40','41','42','43','44','45'],ARRAY['Black','Brown'],4.8,73,NULL,true,true),
('Ashcroft Derby','ashcroft-derby','A refined derby built on a comfort last for all-day office wear.','Formal Shoes','men',169.00,NULL,22,ARRAY['/images/p-formal-2.jpg'],ARRAY['40','41','42','43','44'],ARRAY['Brown','Black'],4.6,39,NULL,false,false),
('Court Grip Sport','court-grip-sport','Multi-court sports shoe with reinforced sidewalls and a high-traction outsole.','Sports Shoes','unisex',139.00,NULL,35,ARRAY['/images/p-sports-1.jpg'],ARRAY['39','40','41','42','43','44'],ARRAY['Red','Blue'],4.5,62,'New',true,false),
('Baseline Court Sneaker','baseline-court-sneaker','Timeless low-profile sneaker in premium leather with a minimal outline.','Sneakers','unisex',95.00,NULL,80,ARRAY['/images/p-sneaker-1.jpg'],ARRAY['38','39','40','41','42','43','44'],ARRAY['White','Red'],4.6,204,NULL,true,true),
('Volt Street Sneaker','volt-street-sneaker','Street-ready sneaker with a chunky sole and durable mixed-material upper.','Sneakers','women',105.00,NULL,26,ARRAY['/images/p-sneaker-2.jpg'],ARRAY['36','37','38','39','40','41'],ARRAY['White','Blue'],4.2,47,'New',false,false),
('Atlas Limited No. 01','atlas-limited-no-01','Numbered limited release with premium hand-stitched detailing. 300 pairs only.','Limited Edition','unisex',249.00,NULL,9,ARRAY['/images/p-limited-1.jpg'],ARRAY['40','41','42','43'],ARRAY['Red','Black'],4.9,31,'Limited',true,true),
('Trailhead All-Terrain','trailhead-all-terrain','Rugged trail runner with a protective toe cap and grippy lugged outsole.','Running Shoes','men',149.00,NULL,0,ARRAY['/images/p-sports-1.jpg'],ARRAY['41','42','43','44','45'],ARRAY['Black','Blue'],4.4,58,NULL,false,false),
('Marlow Loafer','marlow-loafer','Smart leather loafer that transitions from the office to dinner.','Formal Shoes','women',159.00,189.00,15,ARRAY['/images/p-formal-2.jpg'],ARRAY['36','37','38','39','40'],ARRAY['Black','Brown'],4.5,27,'Sale',false,true);

INSERT INTO public.outlets (outlet_name, address, phone, opening_hours, map_url, embed_url) VALUES
('Lagos Flagship Store','14 Adeola Odeku Street, Victoria Island, Lagos','+234 801 234 5678','Mon-Sat: 9:00 - 20:00, Sun: 12:00 - 18:00','https://www.google.com/maps/search/?api=1&query=Adeola+Odeku+Street+Victoria+Island+Lagos','https://www.google.com/maps?q=Adeola%20Odeku%20Street%20Victoria%20Island%20Lagos&output=embed'),
('Abuja Central','Plot 22, Ademola Adetokunbo Crescent, Wuse II, Abuja','+234 802 555 0134','Mon-Sat: 9:00 - 19:00, Sun: Closed','https://www.google.com/maps/search/?api=1&query=Ademola+Adetokunbo+Crescent+Wuse+II+Abuja','https://www.google.com/maps?q=Ademola%20Adetokunbo%20Crescent%20Wuse%20II%20Abuja&output=embed'),
('Port Harcourt Outlet','5 Olu Obasanjo Road, Port Harcourt, Rivers State','+234 803 777 9021','Mon-Sat: 9:30 - 19:30, Sun: 13:00 - 18:00','https://www.google.com/maps/search/?api=1&query=Olu+Obasanjo+Road+Port+Harcourt','https://www.google.com/maps?q=Olu%20Obasanjo%20Road%20Port%20Harcourt&output=embed');

INSERT INTO public.coupons (code, discount_percent) VALUES ('WELCOME10', 10), ('STEP20', 20);
