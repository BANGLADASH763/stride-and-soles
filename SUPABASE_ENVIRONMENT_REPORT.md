# Supabase Environment Report

## Frontend Connection

### Configuration sources inspected

- [src/integrations/supabase/client.ts](src/integrations/supabase/client.ts)
- [src/integrations/supabase/types.ts](src/integrations/supabase/types.ts)
- [.env](.env)
- `.env.local`: not present
- `.env.example`: not present

### Client behavior

`src/integrations/supabase/client.ts` creates a typed Supabase client lazily from:

- `import.meta.env.VITE_SUPABASE_URL`, falling back to `process.env.SUPABASE_URL`
- `import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY`, falling back to `process.env.SUPABASE_PUBLISHABLE_KEY`

It uses persistent auth storage, automatic token refresh, and the project’s brokered preview storage adapter. It does not use a service-role key in frontend code.

### Required variable names

The client expects:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

The requested legacy name `VITE_SUPABASE_ANON_KEY` is not present. The current Supabase key format is a publishable key, so the configured variable name is consistent with the current client implementation.

### Project reference result

The configured values were inspected without printing secrets or credentials.

```text
CURRENT_FRONTEND_SUPABASE_PROJECT: rtuphtwdhqzbaqyvbgqt
EXPECTED_SUPABASE_PROJECT: rtuphtwdhqzbaqyvbgqt
MATCH: YES, by hostname/project reference
```

### Important URL configuration problem

Although the project reference matches, the configured `VITE_SUPABASE_URL` is a PostgreSQL database connection URL using the `db.<project-ref>.supabase.co` host. The Supabase JavaScript client expects the HTTPS project API URL, normally:

```text
https://rtuphtwdhqzbaqyvbgqt.supabase.co
```

The configured value is therefore not the correct URL form for `createClient()` even though its embedded project reference is correct.

Additional configuration problems:

- `VITE_SUPABASE_PROJECT_ID` is populated with an HTTPS project URL rather than only the project reference.
- `SUPABASE_URL`, `SUPABASE_PROJECT_ID`, and `SUPABASE_PUBLISHABLE_KEY` are empty.
- No `.env.local` or `.env.example` file exists.
- The `.env` file contains a database connection credential. It was not printed or copied into this report. Database passwords should not be used as frontend configuration and should be rotated if this file has been exposed or committed.

No environment file was modified.

## Local Supabase Project

### CLI availability

Command run:

```powershell
supabase --version
```

Result: command not found in the current environment.

The Supabase CLI was not installed, and no CLI-based remote inspection was attempted.

### `config.toml` status

`supabase/config.toml` exists and contains:

```toml
project_id = "gnovcvhpiveyemlufccd"
```

This means the repository is structured as a Supabase CLI project, but its local linked/configured project ID does not match the expected project:

```text
Configured local CLI project: gnovcvhpiveyemlufccd
Expected project: rtuphtwdhqzbaqyvbgqt
```

This mismatch must be resolved deliberately before any future link, pull, push, or migration operation. No link or database command was run.

### Migration count

Two local migrations were found:

1. `supabase/migrations/20260827135805_bf59f2ba-5cb6-420e-82c0-423a461bec97.sql`
2. `supabase/migrations/20260827135848_b06c07f0-76c9-47c3-b72c-f5903ca3a157.sql`

## Local Schema

The local schema is defined by the two migrations listed above. The generated TypeScript database definition in [src/integrations/supabase/types.ts](src/integrations/supabase/types.ts) describes the same public tables and the `has_role` function.

### `profiles`

- Purpose: profile metadata for an `auth.users` record
- Columns:
  - `id uuid primary key references auth.users(id) on delete cascade`
  - `full_name text`
  - `email text`
  - `phone text`
  - `created_at timestamptz not null default now()`
- Indexes: primary-key index on `id`; no additional explicit index
- Foreign keys: `profiles.id -> auth.users.id`
- RLS: enabled
- Grants: `SELECT, INSERT, UPDATE` to `authenticated`; all to `service_role`
- Frontend usage: account/auth profile flow, although account update currently uses auth metadata rather than this table

### `user_roles`

- Purpose: assigns `admin` or `customer` role to an auth user
- Columns:
  - `id uuid primary key default gen_random_uuid()`
  - `user_id uuid not null references auth.users(id) on delete cascade`
  - `role public.app_role not null`
- Constraints/indexes: unique constraint on `(user_id, role)` plus primary-key index on `id`
- Foreign keys: `user_roles.user_id -> auth.users.id`
- RLS: enabled
- Grants: `SELECT` to `authenticated`; all to `service_role`
- Frontend usage: admin detection in `src/lib/auth.tsx`

### `products`

- Purpose: public product catalog
- Columns:
  - `id uuid primary key default gen_random_uuid()`
  - `name text not null`
  - `slug text not null unique`
  - `description text not null default ''`
  - `category text not null`
  - `gender text not null default 'unisex'`
  - `price numeric(10,2) not null`
  - `compare_at_price numeric(10,2)`
  - `stock integer not null default 0`
  - `images text[] not null default '{}'`
  - `sizes text[] not null default '{}'`
  - `colors text[] not null default '{}'`
  - `rating numeric(2,1) not null default 0`
  - `review_count integer not null default 0`
  - `badge text`
  - `is_featured boolean not null default false`
  - `is_best_seller boolean not null default false`
  - `created_at timestamptz not null default now()`
- Constraints/indexes: primary-key index on `id`; unique index/constraint on `slug`
- Foreign keys: none
- RLS: enabled
- Grants: public `SELECT` to `anon, authenticated`; `INSERT, UPDATE, DELETE` to `authenticated`; all to `service_role`
- Frontend usage: product listing, filtering, product detail, related products, cart display

### `orders`

- Purpose: order header and customer purchase totals/status
- Columns:
  - `id uuid primary key default gen_random_uuid()`
  - `user_id uuid references auth.users(id) on delete set null`
  - `order_number text not null unique default ('ORD-' || nextval('public.order_number_seq'))`
  - `total_amount numeric(10,2) not null`
  - `order_status text not null default 'Pending'`
  - `payment_status text not null default 'Pending'`
  - `shipping_address jsonb not null default '{}'::jsonb`
  - `coupon_code text`
  - `created_at timestamptz not null default now()`
- Constraints/indexes: primary-key index on `id`; unique index/constraint on `order_number`
- Foreign keys: `orders.user_id -> auth.users.id` with `ON DELETE SET NULL`
- RLS: enabled
- Grants: `SELECT, INSERT, UPDATE` to `authenticated`; all to `service_role`
- Frontend usage: checkout insert and user/admin order reads

### `order_items`

- Purpose: line items belonging to an order
- Columns:
  - `id uuid primary key default gen_random_uuid()`
  - `order_id uuid not null references public.orders(id) on delete cascade`
  - `product_id uuid references public.products(id) on delete set null`
  - `product_name text not null`
  - `quantity integer not null check (quantity > 0)`
  - `selected_size text`
  - `selected_color text`
  - `unit_price numeric(10,2) not null`
- Indexes: primary-key index on `id`; no additional explicit index
- Foreign keys:
  - `order_items.order_id -> orders.id` with `ON DELETE CASCADE`
  - `order_items.product_id -> products.id` with `ON DELETE SET NULL`
- RLS: enabled
- Grants: `SELECT, INSERT` to `authenticated`; all to `service_role`
- Frontend usage: checkout inserts item rows

### `reviews`

- Purpose: product reviews and approval state
- Columns:
  - `id uuid primary key default gen_random_uuid()`
  - `user_id uuid references auth.users(id) on delete cascade`
  - `product_id uuid not null references public.products(id) on delete cascade`
  - `author_name text not null default 'Customer'`
  - `rating integer not null check (rating between 1 and 5)`
  - `review_text text not null default ''`
  - `is_approved boolean not null default true`
  - `created_at timestamptz not null default now()`
- Indexes: primary-key index on `id`; no additional explicit index
- Foreign keys:
  - `reviews.user_id -> auth.users.id` with `ON DELETE CASCADE`
  - `reviews.product_id -> products.id` with `ON DELETE CASCADE`
- RLS: enabled
- Grants: `SELECT` to `anon, authenticated`; `INSERT, UPDATE, DELETE` to `authenticated`; all to `service_role`
- Frontend usage: no current review submission or moderation UI found; homepage testimonials are static

### `outlets`

- Purpose: physical retail location information
- Columns:
  - `id uuid primary key default gen_random_uuid()`
  - `outlet_name text not null`
  - `address text not null`
  - `phone text not null`
  - `opening_hours text not null`
  - `map_url text not null default ''`
  - `embed_url text not null default ''`
  - `created_at timestamptz not null default now()`
- Indexes: primary-key index on `id`; no additional explicit index
- Foreign keys: none
- RLS: enabled
- Grants: `SELECT` to `anon, authenticated`; insert/update/delete to `authenticated`; all to `service_role`
- Frontend usage: outlet listing and homepage preview

### `coupons`

- Purpose: discount code definitions
- Columns:
  - `id uuid primary key default gen_random_uuid()`
  - `code text not null unique`
  - `discount_percent integer not null check (discount_percent between 1 and 90)`
  - `is_active boolean not null default true`
  - `created_at timestamptz not null default now()`
- Constraints/indexes: primary-key index on `id`; unique index/constraint on `code`
- Foreign keys: none
- RLS: enabled
- Grants: `SELECT` to `anon, authenticated`; insert/update/delete to `authenticated`; all to `service_role`
- Frontend usage: current checkout does not query this table; it uses hardcoded coupon logic

### `newsletter_subscribers`

- Purpose: newsletter email subscriptions
- Columns:
  - `id uuid primary key default gen_random_uuid()`
  - `email text not null unique`
  - `subscribed_at timestamptz not null default now()`
- Constraints/indexes: primary-key index on `id`; unique index/constraint on `email`
- Foreign keys: none
- RLS: enabled
- Grants: `INSERT` to `anon, authenticated`; `SELECT, DELETE` to `authenticated`; all to `service_role`
- Frontend usage: newsletter form inserts

### `contact_messages`

- Purpose: inbound support/contact messages
- Columns:
  - `id uuid primary key default gen_random_uuid()`
  - `full_name text not null`
  - `email text not null`
  - `subject text not null`
  - `message text not null`
  - `is_read boolean not null default false`
  - `created_at timestamptz not null default now()`
- Indexes: primary-key index on `id`; no additional explicit index
- Foreign keys: none
- RLS: enabled
- Grants: `INSERT` to `anon, authenticated`; `SELECT, UPDATE` to `authenticated`; all to `service_role`
- Frontend usage: dedicated contact form inserts; homepage contact form is not connected

### Supporting database objects

- Enum: `public.app_role` with values `admin`, `customer`
- Sequence: `public.order_number_seq`, starting at `1001`
- Function: `public.has_role(_user_id uuid, _role public.app_role) returns boolean`, `SECURITY DEFINER`, `STABLE`, `search_path = public`
- Trigger function: `public.handle_new_user()` creates a profile and customer role after an auth user is inserted
- Trigger: `on_auth_user_created` after insert on `auth.users`
- Function grants:
  - `handle_new_user()` revoked from `PUBLIC, anon, authenticated`
  - `has_role()` revoked from `PUBLIC, anon`, granted to `authenticated, service_role`

### Local RLS policy inventory

- Profiles:
  - own profile read, with admin read access
  - own profile insert
  - own profile update
- User roles:
  - own roles read, with admin read access
- Products:
  - public read
  - admin-only write
- Orders:
  - own/admin read
  - own insert
  - admin update
- Order items:
  - own/admin read through the parent order
  - own-order insert
- Reviews:
  - anonymous approved read
  - authenticated approved/own/admin read
  - own insert
  - own/admin update
  - own/admin delete
- Outlets:
  - public read
  - admin-only write
- Newsletter:
  - anonymous/authenticated insert
  - admin read/delete
- Contact messages:
  - anonymous/authenticated insert
  - admin read/update
- Coupons:
  - public read of active records
  - admin-only write

### Local seed/starter data

The first migration seeds:

- 12 product records
- 3 outlet records
- 2 coupon records: `WELCOME10` and `STEP20`

No user, order, order-item, review, newsletter, or contact-message seed records are present in the migrations.

## Remote Schema

Remote inspection was not completed.

Reasons:

- `supabase --version` returned command not found.
- The CLI was not installed because the instruction explicitly prohibited installing or modifying anything at this stage.
- No authenticated Supabase CLI session was available to query remote migration history or schema.
- The frontend `.env` configuration is not suitable for reliable remote inspection because its `VITE_SUPABASE_URL` is a PostgreSQL connection string rather than the HTTPS API URL.

Therefore the following remote facts remain unknown and are not guessed in this report:

- whether project `rtuphtwdhqzbaqyvbgqt` has the local tables
- whether it has products, users, orders, or other rows
- whether local migrations have been applied remotely
- whether remote policies, grants, columns, constraints, or functions differ
- whether remote migration history matches the two local migration files

## Comparison

### Local vs remote

| Area | Local result | Remote result | Difference status |
| --- | --- | --- | --- |
| Project reference | `gnovcvhpiveyemlufccd` in `supabase/config.toml`; frontend host embeds `rtuphtwdhqzbaqyvbgqt` | Expected `rtuphtwdhqzbaqyvbgqt` | Local CLI config mismatch; remote not inspected |
| Tables | 10 application tables defined | Unknown | Cannot compare |
| Functions | `has_role`, `handle_new_user` | Unknown | Cannot compare |
| Triggers | `on_auth_user_created` | Unknown | Cannot compare |
| RLS policies | Defined across all 10 tables | Unknown | Cannot compare |
| Grants | Defined for anon/authenticated/service_role | Unknown | Cannot compare |
| Seed data | 12 products, 3 outlets, 2 coupons | Unknown | Cannot compare |
| Migration history | 2 local migration files | Unknown | Cannot compare |

No remote schema or data claim is made without read-only evidence.

## Migration Plan

No migration or database operation was executed. The safe future sequence is:

1. Correct the frontend environment variables so `VITE_SUPABASE_URL` is the HTTPS project URL and the publishable key is stored under the variable name expected by the client.
2. Remove database credentials from frontend-facing environment files and rotate any exposed database password.
3. Decide whether `supabase/config.toml` should be changed to `rtuphtwdhqzbaqyvbgqt`; do not change it until the intended remote project is confirmed.
4. Install or otherwise make the Supabase CLI available through the approved project setup process.
5. Authenticate the CLI without placing secrets in source files or command history.
6. Link the local project to `rtuphtwdhqzbaqyvbgqt` using a non-destructive command only after explicit confirmation.
7. Use read-only inspection commands to compare remote migration history, schema, policies, functions, triggers, and row counts with the local migrations.
8. Resolve differences as a reviewed migration plan.
9. Only after review and backup/rollback planning, apply migrations to the intended project using the approved deployment process.
10. Regenerate `src/integrations/supabase/types.ts` from the authoritative remote schema after migration state is confirmed.
11. Verify frontend reads/writes and RLS with separate anonymous, authenticated-user, and admin test accounts.

The project should not run `db push`, `db reset --linked`, destructive SQL, or any data deletion as part of the comparison phase.

## Safety Status

- No database write was performed.
- No migration was pushed.
- No `db push` was run.
- No `db reset --linked` was run.
- No destructive SQL was executed.
- No remote data was deleted or overwritten.
- No environment file or application code was modified.
- Credentials and keys were intentionally redacted from this report.

## Immediate Blockers

1. `VITE_SUPABASE_URL` is in the wrong format for the Supabase JavaScript client.
2. The local Supabase CLI project ID does not match the expected project reference.
3. The Supabase CLI is unavailable, so remote schema/data/migration comparison cannot yet be performed.
4. `.env.local` and `.env.example` are absent, leaving no safe documented configuration template.
5. A database credential is present in `.env`; it should not be exposed to frontend tooling and should be rotated if exposure is possible.
