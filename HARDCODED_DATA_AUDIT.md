# Hardcoded Data Audit

## Scope

Audited every route under `src/routes`, every site component under `src/components/site`, the shared catalog/store/auth modules, and the Supabase migrations. The purpose was to distinguish static presentation content from hardcoded business data and simulated outcomes.

No application functionality was modified.

## REAL SUPABASE INTEGRATION

### Products and outlets

- [src/lib/catalog.ts](src/lib/catalog.ts)
  - `fetchProducts()` reads `products` from Supabase.
  - `fetchProductBySlug()` reads a single `products` row by slug.
  - `fetchOutlets()` reads `outlets` from Supabase.
- [src/components/site/ShopView.tsx](src/components/site/ShopView.tsx)
  - Uses the shared `productsQuery`, then performs client-side filtering and sorting on the returned Supabase product data.
- [src/routes/index.tsx](src/routes/index.tsx)
  - Featured, new-arrival, best-seller, and outlet sections are derived from Supabase query results.
- [src/routes/men.tsx](src/routes/men.tsx), [src/routes/women.tsx](src/routes/women.tsx), [src/routes/new-arrivals.tsx](src/routes/new-arrivals.tsx), and [src/routes/shop.tsx](src/routes/shop.tsx)
  - Use `ShopView`; no hardcoded product records are present.
- [src/routes/product/$slug.tsx](src/routes/product/$slug.tsx)
  - Reads product details and related products from Supabase-backed queries.
- [src/routes/outlets.tsx](src/routes/outlets.tsx)
  - Reads outlet records through `fetchOutlets()`.

### Authentication

- [src/routes/auth.tsx](src/routes/auth.tsx)
  - Login uses `supabase.auth.signInWithPassword()`.
  - Registration uses `supabase.auth.signUp()`.
  - Google authentication uses `supabase.auth.signInWithOAuth()`.
- [src/routes/reset-password.tsx](src/routes/reset-password.tsx)
  - Password reset uses `supabase.auth.resetPasswordForEmail()`.
- [src/routes/account.tsx](src/routes/account.tsx)
  - Logout uses `supabase.auth.signOut()`.
  - Profile name update uses `supabase.auth.updateUser()`.
- [src/lib/auth.tsx](src/lib/auth.tsx)
  - Session state uses `onAuthStateChange()` and `getSession()`.
  - Admin state is queried from `user_roles`.
- [src/routes/__root.tsx](src/routes/__root.tsx)
  - Registers an auth-state listener for browser/session behavior.

These authentication flows are real Supabase calls, not simulated authentication. Provider configuration and runtime credentials still need deployment verification.

### Orders and contact/newsletter submissions

- [src/routes/checkout.tsx](src/routes/checkout.tsx)
  - Inserts an order into `orders`.
  - Inserts cart lines into `order_items`.
- [src/routes/orders.tsx](src/routes/orders.tsx)
  - Reads the authenticated user’s orders from `orders` with a `user_id` filter.
- [src/routes/contact.tsx](src/routes/contact.tsx)
  - Inserts validated form data into `contact_messages`.
- [src/components/site/Newsletter.tsx](src/components/site/Newsletter.tsx)
  - Inserts validated email data into `newsletter_subscribers`.

## FALLBACK DATA

These values are fallbacks or static presentation defaults, not product/catalog mocks.

### Shared data and UI defaults

- [src/lib/catalog.ts](src/lib/catalog.ts)
  - `CATEGORY_IMAGES` supplies local image paths for category presentation.
  - `ALL_SIZES`, `ALL_COLORS`, and `COLOR_SWATCH` are filter/display metadata.
  - `formatPrice()` is a formatting utility.
- [src/components/site/ShopView.tsx](src/components/site/ShopView.tsx)
  - Uses `data ?? []` while the product query is loading or unavailable.
  - Default max price is `$300`.
  - Default sort is `newest`.
- [src/routes/product/$slug.tsx](src/routes/product/$slug.tsx)
  - Uses `One size` and `Default` when product size/color arrays are empty.
  - Uses `#9CA3AF` when a color has no configured swatch.
- [src/components/site/ProductCard.tsx](src/components/site/ProductCard.tsx)
  - Uses `One size`, `Default`, and `#9CA3AF` as defensive display/cart fallbacks.
- [src/components/site/QuickViewDialog.tsx](src/components/site/QuickViewDialog.tsx)
  - Initializes empty size/color state if the selected product has no values.
- [src/lib/store.tsx](src/lib/store.tsx)
  - Uses empty arrays as localStorage fallbacks for cart, wishlist, and recently viewed state.
  - This is local-state fallback behavior, not a fake database response.
- [src/routes/index.tsx](src/routes/index.tsx)
  - Uses `/images/p-running-1.jpg` as a fallback if a category image key is absent.
  - Uses empty query-result arrays while Supabase data is loading.
- [src/routes/admin.tsx](src/routes/admin.tsx)
  - Uses empty arrays for products/orders while queries are not populated.
- [src/routes/orders.tsx](src/routes/orders.tsx), [src/routes/outlets.tsx](src/routes/outlets.tsx)
  - Render empty states when no database records are returned.

These fallbacks are acceptable as defensive UI behavior, but they should not be mistaken for proof that data exists.

## MOCK DATA

### Static marketing and informational content

These arrays are hardcoded content for presentation, not database-backed business records.

- [src/routes/index.tsx](src/routes/index.tsx)
  - `FEATURED_CATEGORIES`: four static category cards.
  - `BENEFITS`: four static service/marketing benefits.
  - Three customer testimonials are hardcoded in the reviews section.
  - Hero statistics `12k+`, `4.9/5`, and `30 days` are hardcoded marketing claims.
  - Story/contact copy and contact details are hardcoded.
- [src/routes/faq.tsx](src/routes/faq.tsx)
  - Four FAQ question/answer records are hardcoded.
- [src/components/site/Header.tsx](src/components/site/Header.tsx)
  - `NAV` is a static navigation configuration. This is normal UI configuration, not business data.
- [src/components/site/Footer.tsx](src/components/site/Footer.tsx)
  - Company/shop/support/legal navigation arrays are static UI configuration.
  - Footer company description, contact/legal copy, and payment/returns claim are hardcoded presentation content.
- [src/components/site/ShopView.tsx](src/components/site/ShopView.tsx)
  - Filter metadata comes from static constants in `catalog.ts`, while actual products come from Supabase.
- [src/routes/about.tsx](src/routes/about.tsx)
  - Three value proposition cards and company story are hardcoded informational content.
- [src/routes/privacy-policy.tsx](src/routes/privacy-policy.tsx)
  - Policy prose is hardcoded static content.
- [src/routes/returns-policy.tsx](src/routes/returns-policy.tsx)
  - Policy prose is hardcoded static content.
- [src/routes/shipping-policy.tsx](src/routes/shipping-policy.tsx)
  - Policy prose is hardcoded static content.
- [src/routes/terms.tsx](src/routes/terms.tsx)
  - Terms prose is hardcoded static content.

### Seed data

- `supabase/migrations/20260827135805_bf59f2ba-5cb6-420e-82c0-423a461bec97.sql`
  - Seeds product, outlet, and coupon rows using SQL `INSERT` statements.
  - This is development/database seed data, not frontend mock data.
  - Production deployments should replace or supplement these records through an intentional catalog-management process.

### Non-functional external links

- [src/components/site/Footer.tsx](src/components/site/Footer.tsx)
  - Social links all point to `https://example.com`, so they are placeholder links.
  - Careers points to `/careers` and Blog points to `/blog`, but no corresponding route files were found.

## PLACEHOLDER BUSINESS LOGIC

### Checkout payment is simulated

- [src/routes/checkout.tsx](src/routes/checkout.tsx)
  - Card number, expiry, and CVC inputs are plain UI fields with no payment provider integration.
  - `payment_status: "Paid"` is written to the order without a payment authorization or confirmation.
  - A customer can receive `Order placed successfully.` after database inserts even though no payment was processed.
  - The success screen says the order is being processed based on the local insert result, not an external payment result.

This is the most serious fake-success behavior in the application.

### Coupon validation is fake/hardcoded

- [src/routes/cart.tsx](src/routes/cart.tsx)
- [src/routes/checkout.tsx](src/routes/checkout.tsx)

Both pages use:

```ts
coupon.trim().toUpperCase() === "SAVE10" ? cartTotal * 0.1 : 0
```

Problems:

- `SAVE10` is not loaded from the Supabase `coupons` table.
- Seeded database coupons `WELCOME10` and `STEP20` are ignored.
- Invalid codes do not produce a validation error; they silently produce zero discount.
- The submitted coupon string is stored in the order even when it is invalid.
- Discount and total are calculated in the browser and are therefore not authoritative.

### Checkout order number is not the required business format

- [src/routes/checkout.tsx](src/routes/checkout.tsx)
  - Generates `SS-${Date.now().toString().slice(-8)}`.
  - This does not implement the requested `SN-YYYYMMDD-XXXX` format.
  - It is not a robust business-level uniqueness strategy, although the database unique constraint can reject collisions.

### Checkout is not transactional

- [src/routes/checkout.tsx](src/routes/checkout.tsx)
  - Inserts the order first, then inserts order items separately.
  - If order-item insertion fails, the order remains in the database and the cart is not cleared.
  - There is no server-side transaction or cleanup path.

### Homepage contact form is non-functional

- [src/routes/index.tsx](src/routes/index.tsx)
  - The “Talk to our team” form contains uncontrolled inputs and a button without an `onSubmit` handler.
  - It does not insert into `contact_messages`.
  - The dedicated `/contact` page is connected, but the homepage form is presentation-only and can create a false expectation of submission.

### Review content is static and review functionality is absent

- [src/routes/index.tsx](src/routes/index.tsx)
  - Customer reviews are hardcoded testimonials and are not read from the `reviews` table.
- No route or site component currently submits reviews or moderates them.
- The database table and RLS policies exist, but the user-facing functionality does not.

### Local cart and wishlist are not database-backed

- [src/lib/store.tsx](src/lib/store.tsx)
  - Cart, wishlist, and recently viewed IDs are stored in browser localStorage.
  - This is valid for guest-local behavior, but it is not synchronized across devices or tied to a user profile.
  - There is no Supabase cart or wishlist table in the schema reviewed.

### Admin dashboard is read-only/incomplete

- [src/routes/admin.tsx](src/routes/admin.tsx)
  - Reads products and orders, but does not implement product CRUD, order status updates, coupon CRUD, outlet CRUD, or review moderation.
  - `StatCard` and inventory/order lists are real query-backed display, but the dashboard is not a complete admin business system.

### Informational authentication messages

- [src/routes/auth.tsx](src/routes/auth.tsx)
- [src/routes/reset-password.tsx](src/routes/reset-password.tsx)
- [src/routes/account.tsx](src/routes/account.tsx)
- [src/components/site/Newsletter.tsx](src/components/site/Newsletter.tsx)
- [src/routes/contact.tsx](src/routes/contact.tsx)

Success messages are emitted after successful Supabase API responses, so they are not simulated by themselves. They remain unverified until runtime credentials and browser interaction are tested.

## CRITICAL ISSUES TO FIX

### Priority 1: Never mark an unpaid order as paid

The checkout currently writes `payment_status: "Paid"` with placeholder card fields. This can create false financial records and mislead customers and operations.

Required direction:

- Integrate a real payment provider through a trusted server-side boundary.
- Set payment status only from verified provider events.
- Keep card data out of application storage and frontend logs.

### Priority 2: Make coupon totals authoritative

Coupon validation and total calculation must be server-side and database-backed.

Required direction:

- Load active coupon records from Supabase or validate them in a trusted server function.
- Reject invalid, expired, inactive, or malformed codes.
- Recalculate the total from current product prices and stock on the server.
- Do not trust browser-supplied prices, discounts, or payment status.

### Priority 3: Make order creation atomic

Order and order-item creation currently use two independent client requests.

Required direction:

- Use a server-side transaction/RPC/edge function.
- Create the order and all items atomically.
- Decrement or reserve stock within the same trusted workflow.
- Avoid orphaned order headers after item insertion failure.

### Priority 4: Fix false-positive customer forms

The homepage contact form appears actionable but does nothing, and footer links include placeholder destinations.

Required direction:

- Connect the homepage form to the same validated contact submission flow or link clearly to `/contact`.
- Replace `example.com` social links with real configured URLs or remove the links.
- Add `/careers` and `/blog` routes only if those destinations are intended, otherwise remove those links.

### Priority 5: Clarify reviews and marketing claims

The homepage presents hardcoded testimonials and numerical claims while a `reviews` table exists but is unused.

Required direction:

- Either label testimonials as editorial marketing content or load approved reviews from Supabase.
- Avoid presenting hardcoded aggregate ratings/customer counts as live metrics.
- Implement review submission/moderation before presenting database-backed review claims.

### Priority 6: Decide the persistence contract for cart and wishlist

LocalStorage-only behavior means signed-in customers do not get cross-device cart/wishlist continuity.

Required direction:

- Decide whether cart/wishlist are intentionally guest-local or need user persistence.
- If persistent, add a protected schema and synchronize only the authenticated user’s records.

## Classification Summary

### REAL SUPABASE INTEGRATION

- Products and product details
- Outlets
- Login, registration, Google OAuth, logout, password reset, session state
- Contact page submission
- Newsletter submission
- Order header and order-item insertion code
- User order query
- Admin role lookup
- Admin product/order read queries

### FALLBACK DATA

- Empty query arrays
- Empty localStorage cart/wishlist/recently viewed arrays
- Default size/color values
- Default color swatch
- Local category image paths
- Loading skeletons and empty states

### MOCK DATA

- Homepage categories and benefits
- Homepage testimonials
- Homepage statistics
- FAQ content
- About/policy/terms content
- Static navigation metadata
- Seed SQL catalog/outlet/coupon rows
- Footer `example.com` social URLs and missing Careers/Blog destinations

### PLACEHOLDER BUSINESS LOGIC

- Fake payment UI
- Unverified `Paid` order status
- Hardcoded `SAVE10` coupon validation
- Browser-authoritative discount/total
- Non-transactional order and order-item inserts
- Non-standard order number generation
- Homepage contact form with no submit handler
- Static reviews instead of database-backed reviews
- Read-only/incomplete admin operations
- Local-only cart and wishlist persistence

### CRITICAL ISSUES TO FIX

The highest-risk issue is the checkout path: it can create an order that is marked paid without a real payment. The next risks are client-controlled totals/coupons and non-atomic order persistence. These should be addressed before presenting checkout as production-ready.
