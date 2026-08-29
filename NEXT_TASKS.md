# Immediate Audit & Completion Tasks

## Current Situation

The storefront routes have been scaffolded but have not been fully verified because the development environment did not have a working Node/npm installation during the previous implementation session.

Assume nothing is production-ready until verified.

---

# Phase 1 — Codebase Audit

Before adding new features:

## Verify Routing

Inspect:

```text
src/routes
src/router.tsx
src/routeTree.gen.ts
```

Tasks:

* Ensure every created route is registered correctly.
* Confirm TanStack Router conventions are respected.
* Verify dynamic route naming.

Particularly check:

```text
src/routes/product/$slug.tsx
```

or

```text
src/routes/product/%24slug.tsx
```

Only one should exist.

Remove incorrect files.

---

## Verify Imports

Search for:

```text
Cannot resolve module
Unused imports
Broken imports
Circular dependencies
```

Fix all issues before feature work.

---

## Verify Route Navigation

Ensure Header and Footer links point to existing routes.

Check:

* Home
* Shop
* Men
* Women
* New Arrivals
* About
* Outlets
* Contact
* Wishlist
* Cart
* Account

---

# Phase 2 — Build Validation

Run:

```bash
npm install
npm run build
```

Resolve:

* TypeScript errors
* Route generation issues
* Missing exports
* Missing dependencies

Do not continue until build succeeds.

---

# Phase 3 — Supabase Validation

Audit all database integrations.

## Products

Verify:

```typescript
fetchProducts()
fetchProductBySlug()
```

actually read from Supabase.

---

## Orders

Verify checkout creates:

### orders

```text
orders
```

record

and

### order_items

```text
order_items
```

records.

---

## Newsletter

Verify:

```text
newsletter_subscribers
```

receives inserts.

---

## Contact Form

Verify:

```text
contact_messages
```

receives inserts.

---

## Authentication

Verify:

* Login
* Register
* Google Login
* Logout
* Password Reset

work with Supabase Auth.

---

# Phase 4 — Checkout Completion

Current checkout page may only be a UI scaffold.

Implement:

## Order Creation

On successful checkout:

1. Create order.
2. Create order items.
3. Apply coupon if supplied.
4. Calculate totals.
5. Empty cart.

---

## Order Number Generation

Create format:

```text
SN-YYYYMMDD-XXXX
```

Example:

```text
SN-20260827-4821
```

Must be unique.

---

## Order Status

Default:

```text
Pending
```

---

# Phase 5 — Account Area

Verify:

```text
/account
/orders
```

are protected routes.

Guests should redirect to:

```text
/auth
```

---

## Account Page

Must display:

* Profile data
* Wishlist
* Recent orders

---

## Orders Page

Must display:

* Order number
* Status
* Date
* Total
* Order details

---

# Phase 6 — Admin Dashboard

Current admin dashboard is a placeholder.

Implement:

## Product Management

CRUD

### Create Product

### Edit Product

### Delete Product

---

## Order Management

View all orders.

Update:

* Pending
* Processing
* Shipped
* Delivered
* Cancelled

---

## Coupon Management

CRUD

---

## Outlet Management

CRUD

---

## Review Moderation

Approve/remove reviews.

---

# Phase 7 — Home Page Audit

Verify Home contains:

* Hero
* Categories
* Featured Products
* New Arrivals
* Best Sellers
* About Preview
* Outlets Preview
* Reviews
* Newsletter
* Contact

No placeholder content.

No hardcoded products.

All product sections should use Supabase data.

---

# Phase 8 — Performance

Target:

```text
Lighthouse > 90
```

Verify:

* Lazy loaded images
* Optimized queries
* Responsive layouts
* Accessibility
* SEO metadata

---

# Final Definition of Done

Project is complete only when:

* Build passes with zero TypeScript errors.
* Route tree is clean.
* Authentication works.
* Product browsing works.
* Product details work.
* Cart works.
* Checkout creates orders.
* Account area works.
* Admin dashboard CRUD works.
* Supabase integration is verified.
* No placeholder pages remain.
* Lighthouse score exceeds 90.
