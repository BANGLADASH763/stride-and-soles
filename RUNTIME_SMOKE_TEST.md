# Runtime Smoke Test

## Test Environment

- Dev server command: `npm run dev -- --host 127.0.0.1`
- Vite version: `8.1.5`
- Requested port: `8080`
- Actual port: `8081` because port 8080 was already in use
- Local URL: `http://127.0.0.1:8081/`
- Server startup: successful
- Browser automation: blocked by the current network policy for localhost/127.0.0.1

The route checks below were performed against the running local server with HTTP requests. Because the integrated browser could not open localhost, browser-only behavior such as client-side navigation, visual rendering, console errors, Supabase responses, and form interaction could not be directly verified in this session.

## Route Results

### WORKING

These routes responded with HTTP 200 from the running Vite server and are not inherently dependent on an authenticated session to render their page shell.

| Route | Result | Evidence / notes |
| --- | --- | --- |
| `/` | WORKING | HTTP 200; homepage response returned successfully |
| `/shop` | WORKING | HTTP 200; shop response returned successfully |
| `/men` | WORKING | HTTP 200; men response returned successfully |
| `/women` | WORKING | HTTP 200; women response returned successfully |
| `/new-arrivals` | WORKING | HTTP 200; new-arrivals response returned successfully |
| `/about` | WORKING | HTTP 200; static informational page response returned successfully |
| `/outlets` | PARTIALLY WORKING | HTTP 200; page shell responds, but outlet data requires Supabase runtime access |
| `/contact` | PARTIALLY WORKING | HTTP 200; page shell responds, but form submission requires Supabase runtime access |
| `/privacy-policy` | WORKING | HTTP 200; static policy page response returned successfully |
| `/returns-policy` | WORKING | HTTP 200; static policy page response returned successfully |
| `/shipping-policy` | WORKING | HTTP 200; static policy page response returned successfully |
| `/terms` | WORKING | HTTP 200; static terms page response returned successfully |
| `/faq` | WORKING | HTTP 200; static FAQ page response returned successfully |

### PARTIALLY WORKING

These routes respond with HTTP 200, but their primary behavior depends on local state, authentication, or database access that could not be exercised in the browser.

| Route | Result | Reason |
| --- | --- | --- |
| `/product/stride-pro-runner` | PARTIALLY WORKING | HTTP 200 and valid existing slug route; product content depends on Supabase data and client rendering |
| `/cart` | PARTIALLY WORKING | HTTP 200; cart depends on localStorage/store hydration and was not interactively tested |
| `/wishlist` | PARTIALLY WORKING | HTTP 200; wishlist depends on localStorage/store hydration and product data |
| `/checkout` | PARTIALLY WORKING | HTTP 200; requires authenticated user, cart contents, form completion, and Supabase inserts |
| `/auth` | PARTIALLY WORKING | HTTP 200; page responds, but login/registration/Google OAuth require Supabase configuration and interaction |
| `/reset-password` | PARTIALLY WORKING | HTTP 200; page responds, but reset email flow requires Supabase Auth interaction |
| `/account` | PARTIALLY WORKING | HTTP 200; protected behavior redirects unauthenticated users to `/auth`; authenticated profile behavior was not browser-tested |
| `/orders` | PARTIALLY WORKING | HTTP 200; protected behavior redirects unauthenticated users to `/auth`; authenticated order query was not browser-tested |
| `/admin` | PARTIALLY WORKING | HTTP 200; admin role protection and order query require authenticated Supabase session and role data |

### BROKEN

No route returned an HTTP error from the running local Vite server.

This does not prove that all route interactions are functionally correct. Browser interaction and console validation were blocked by the integrated browser’s localhost network policy.

## Complete HTTP Smoke-Test Evidence

Command used:

```powershell
$routes = @('/', '/shop', '/men', '/women', '/new-arrivals', '/cart', '/wishlist', '/checkout', '/about', '/outlets', '/contact', '/auth', '/reset-password', '/account', '/orders', '/admin', '/privacy-policy', '/returns-policy', '/shipping-policy', '/terms', '/faq', '/product/stride-pro-runner')
```

Each route was requested from `http://127.0.0.1:8081` using `Invoke-WebRequest`.

All 22 routes returned status `200`:

```text
/                             200
/shop                         200
/men                          200
/women                        200
/new-arrivals                 200
/cart                         200
/wishlist                     200
/checkout                    200
/about                        200
/outlets                      200
/contact                     200
/auth                        200
/reset-password              200
/account                     200
/orders                      200
/admin                       200
/privacy-policy              200
/returns-policy              200
/shipping-policy             200
/terms                       200
/faq                         200
/product/stride-pro-runner   200
```

## Customer Journey Audit

### 1. Browsing products

Status: PARTIALLY WORKING

What is present:

- Product listing routes exist and respond successfully.
- Product listing code reads from Supabase through `fetchProducts()`.
- Product detail code reads from Supabase through `fetchProductBySlug()`.
- The existing seeded slug `stride-pro-runner` has a valid route.

Remaining risk:

- Product data and product images require Supabase/runtime configuration.
- The browser could not be used to confirm rendered product cards, loading states, or client console output.

### 2. Adding to cart

Status: PARTIALLY WORKING

What is present:

- Product detail code calls `addToCart()`.
- Cart state is stored in the shared `StoreProvider` and localStorage.
- Cart route renders from the shared store.

Remaining risk:

- No interactive browser click test was possible.
- Cart persistence is local-only, not Supabase-backed.
- Cart state depends on client hydration and localStorage.

### 3. Checking out

Status: PARTIALLY WORKING, HIGH RISK

What is present:

- Checkout has a multi-step UI.
- The place-order handler inserts an `orders` row.
- It then inserts corresponding `order_items` rows.
- It clears the cart after both inserts succeed.

Critical limitations:

- The payment fields are UI placeholders; no payment processor is integrated.
- The coupon logic is hardcoded to `SAVE10` rather than verified against the `coupons` table.
- The flow sets `payment_status` to `Paid` without processing or verifying a payment.
- Form validation is incomplete before order creation.
- The browser could not exercise the authenticated checkout flow or verify the Supabase writes.
- There is no rollback or cleanup if order creation succeeds but order-item creation fails.

### 4. Viewing orders

Status: PARTIALLY WORKING

What is present:

- `/orders` exists and queries `orders` filtered by the authenticated user ID.
- RLS policies restrict order reads to the owning user or an admin.
- `/account` links to the order history route.

Remaining risk:

- The protected authenticated flow was not browser-tested.
- Order details and order items are not displayed in the current orders page.
- No end-to-end order was created during this smoke test.

## Highest-Priority Missing Business Functionality

The highest-priority blocker for a real customer journey is **a real, verified checkout/payment transaction flow**.

The current code can attempt to create database records, but it does not provide a production checkout because:

1. Payment inputs are placeholders and are not connected to a payment provider.
2. The code marks the payment as `Paid` without payment verification.
3. Coupon validation is not database-backed.
4. The order and order-item inserts have no transactional server-side boundary.
5. The complete authenticated Supabase path has not yet been verified in a real browser session.

This is more urgent than admin or review features because it directly prevents a customer from completing a trustworthy purchase, even though browsing and local cart state are available.

## Recommended Next Implementation Order

1. Restore browser access to the local dev server and run an interactive smoke test with console capture.
2. Verify Supabase environment variables and authenticated session behavior.
3. Implement server-side payment creation and confirmation with a real payment provider.
4. Move order creation and order-item creation behind a transactional trusted boundary.
5. Validate coupons against the `coupons` table and calculate totals server-side.
6. Re-run checkout and order-history end-to-end tests.
7. Only after this customer path is verified, implement secondary admin and review functionality.

## Final Classification

- WORKING: local server startup; all 22 route URLs return HTTP 200; static informational pages; route discovery and SSR response generation
- PARTIALLY WORKING: product data display, outlets, contact submission, auth flows, local cart, local wishlist, checkout persistence, account, orders, admin
- BROKEN: no HTTP-level route is broken; browser-level runtime status remains unverified because localhost access is blocked by the current browser network policy
