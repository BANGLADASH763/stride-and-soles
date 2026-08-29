# Supabase Audit

## Summary

The project includes a real Supabase schema and frontend usage for several storefront features. Some features are connected and functional, while others remain UI-only or partially connected. The database schema in the migration files includes RLS policies and role checks, which is a strong foundation, but the app still needs a clean build and environment verification before it can be considered production-ready.

---

## Database tables

### 1. `profiles`

- Purpose: stores user profile metadata linked to `auth.users`
- Frontend usage: user profile data is referenced by the auth flow and account page; the schema also includes a trigger to create the row on signup
- Current status: PARTIALLY WORKING
- Notes:
  - `handle_new_user()` creates a profile record automatically.
  - RLS allows authenticated users to read their own profile, or admin users to read other profiles.
  - The account page updates `auth.users` metadata via `supabase.auth.updateUser`, not the `profiles` table directly.

### 2. `user_roles`

- Purpose: maps user IDs to roles such as `admin` and `customer`
- Frontend usage: `src/lib/auth.tsx` checks `user_roles` for `admin`
- Current status: WORKING
- Notes:
  - There is a `public.has_role()` SQL function.
  - The app uses this to determine `isAdmin` for access restrictions.

### 3. `products`

- Purpose: storefront catalog data
- Frontend usage: `src/lib/catalog.ts` uses `fetchProducts()` and `fetchProductBySlug()` from `products`
- Current status: WORKING
- Notes:
  - Public read is allowed.
  - Admin write policies exist.
  - Product listing and detail pages are connected to the table.

### 4. `orders`

- Purpose: stores order header data for a user
- Frontend usage: checkout creates a row in `orders`; `orders.tsx` reads orders filtered by `user_id`
- Current status: PARTIALLY WORKING
- Notes:
  - RLS allows users to read their own orders and admins to read all orders.
  - Insert policy requires `auth.uid() = user_id`.
  - The checkout code uses `user_id: user.id` and inserts order headers.

### 5. `order_items`

- Purpose: stores individual purchased items for each order
- Frontend usage: checkout inserts into `order_items`
- Current status: PARTIALLY WORKING
- Notes:
  - Insert policy allows only rows attached to an order where the current user owns the order.
  - This matches the intended user-owned workflow.
  - The order creation mechanism is present in the UI but still needs end-to-end verification once the build environment is fixed.

### 6. `reviews`

- Purpose: user-submitted product reviews
- Frontend usage: not clearly wired to any current route or form in the app
- Current status: NOT IMPLEMENTED
- Notes:
  - Table and RLS exist.
  - The current app does not appear to expose a review creation or moderation UI.

### 7. `outlets`

- Purpose: physical store or outlet locations
- Frontend usage: `fetchOutlets()` is used in homepage and outlet pages
- Current status: WORKING
- Notes:
  - Public read is allowed.
  - Admin writes are protected by RLS.

### 8. `newsletter_subscribers`

- Purpose: stores newsletter email signups
- Frontend usage: `src/components/site/Newsletter.tsx` inserts into `newsletter_subscribers`
- Current status: WORKING
- Notes:
  - Public insert policy exists.
  - Admin read/delete policies exist.

### 9. `contact_messages`

- Purpose: stores user contact form submissions
- Frontend usage: `src/routes/contact.tsx` inserts into `contact_messages`
- Current status: WORKING
- Notes:
  - Public insert is allowed.
  - Admin read/update is allowed.

### 10. `coupons`

- Purpose: discount codes
- Frontend usage: checkout UI checks a hardcoded `SAVE10` code in the frontend; there is no verified database lookup for coupons in the app code
- Current status: PARTIALLY WORKING
- Notes:
  - `coupons` table exists with public read for active coupons.
  - The checkout flow currently uses local UI logic rather than loading active coupons from Supabase.

---

## Authentication

### Login
- File usage: `src/routes/auth.tsx`
- Status: CONNECTED
- Implementation: `supabase.auth.signInWithPassword()`
- Notes: the auth flow is wired to Supabase Auth.

### Registration
- File usage: `src/routes/auth.tsx`
- Status: CONNECTED
- Implementation: `supabase.auth.signUp()`
- Notes: this creates the `auth.users` record and triggers the SQL trigger that populates `profiles` and `user_roles`.

### Google login
- File usage: `src/routes/auth.tsx`
- Status: CONNECTED
- Implementation: `supabase.auth.signInWithOAuth({ provider: 'google' })`
- Notes: this is wired to Supabase provider auth.

### Logout
- File usage: `src/routes/account.tsx`
- Status: CONNECTED
- Implementation: `supabase.auth.signOut()`

### Password reset
- File usage: `src/routes/reset-password.tsx`
- Status: CONNECTED
- Implementation: `supabase.auth.resetPasswordForEmail()`

### Session handling
- File usage: `src/lib/auth.tsx`, `src/routes/__root.tsx`
- Status: CONNECTED
- Notes:
  - `onAuthStateChange` and `getSession()` are both used.
  - The app tracks the active session and admin role in context.

---

## RLS

The migration files establish strong RLS controls for the main tables.

### Working protections

- `public.products` allows public reads and admin-only writes.
- `public.outlets` allows public reads and admin-only writes.
- `public.user_roles` allows a user to read their own role information and admins to read all roles.
- `public.orders` allows authenticated users to read their own orders and admins to read all orders.
- `public.order_items` allows users to read order items tied to their own orders, and admins to read all.
- `public.newsletter_subscribers` allows public inserts and admin read/delete.
- `public.contact_messages` allows anonymous/authenticated insert and admin read/update.
- `public.coupons` allows public read of active coupons and admin writes.

### Important security posture

- No service-role keys are placed in frontend code.
- The client uses the publishable key and environment variables only.
- The app should not bypass RLS by using service-role credentials in the browser.

### Remaining RLS-related risk

The app code must be evaluated for whether it accidentally exposes records through user-owned joins or unfiltered selects. The current migration rules are generally protective, but the full app behavior still needs build/runtime validation.

---

## Orders

### Order creation status

- File usage: `src/routes/checkout.tsx`
- Status: PARTIALLY WORKING
- Implementation: inserts into `orders` after checkout form completion
- Notes:
  - The code creates a row with `user_id`, `order_number`, `total_amount`, `shipping_address`, `coupon_code`, `order_status`, and `payment_status`.
  - This is consistent with the schema.
  - It still needs a successful runtime validation after the environment issue is fixed.

### Order item creation status

- File usage: `src/routes/checkout.tsx`
- Status: PARTIALLY WORKING
- Implementation: inserts each cart line into `order_items`
- Notes:
  - The schema supports `product_id`, `product_name`, `quantity`, `selected_size`, `selected_color`, and `unit_price`.
  - This is connected to `orders` through `order_id`.

### Order status handling

- File usage: `src/routes/checkout.tsx`, `src/routes/orders.tsx`
- Status: PARTIALLY WORKING
- Notes:
  - Status is set to `Pending` on insertion.
  - Admin pages can read it, but there is no complete admin update workflow yet.

### User order history

- File usage: `src/routes/orders.tsx`
- Status: WORKING IN PRINCIPLE
- Notes:
  - The query filters by `user_id` and reads only that user’s orders.
  - This matches the database policy.

---

## Admin

### How admin status is determined

- File usage: `src/lib/auth.tsx`
- Status: WORKING
- Implementation:
  - `supabase.from('user_roles').select('role').eq('user_id', userId).eq('role','admin').maybeSingle()`
  - The `has_role()` database function is the back-end authority.

### Which admin operations currently work

- Reading orders in the admin dashboard (`src/routes/admin.tsx`)
- Reading products in the admin dashboard
- Checking the admin role
- RLS-based restrictions for protected data

### Which admin operations are still missing

- Product CRUD management UI
- Coupon CRUD management UI
- Outlet CRUD management UI
- Review moderation workflow
- Order status updates beyond basic read access

These are still placeholder or incomplete in the current app.

---

## Problems by category

### WORKING

- public product reads from `products`
- public outlet reads from `outlets`
- newsletter signup inserts
- contact form inserts
- login/register/logout/reset-password flow via Supabase Auth
- admin role detection via `user_roles`
- basic user order history query filtered by `user_id`
- RLS policy structure for key tables

### PARTIALLY WORKING

- checkout order creation flow in `src/routes/checkout.tsx`
- checkout order item creation flow
- profile handling in the account page
- coupon handling in checkout UI
- `orders`/`order_items` relationship flow

### NOT IMPLEMENTED

- review submission and moderation system
- admin CRUD for products, coupons, outlets
- order status update workflow for admins
- coupon lookup from the database rather than a hardcoded UI check
- cart or wishlist persistence in Supabase

### BLOCKED

- app build and route generation are blocked by the Node/PATH environment issue
- end-to-end runtime verification of Supabase flows is blocked until the build environment is fixed

---

## Final assessment

The Supabase schema is thoughtfully designed and includes protective RLS for the critical tables. Product catalog, outlet data, newsletters, contact messages, and auth are clearly wired to the database. Orders and order items are also connected in the UI, but they remain unverified at runtime because the build pipeline is currently blocked by the environment issue. The project is not yet at a completion-ready state, and no additional feature implementation should continue until the environment and route-generation issues are resolved.
