# Supabase Pre-Migration Verification

## Target Project

```text
rtuphtwdhqzbaqyvbgqt
```

## CONFIRMED

The following facts were directly verified through the authenticated Supabase management/API layer:

- CLI version: `2.116.0`
- Project name: `stride`
- Project reference: `rtuphtwdhqzbaqyvbgqt`
- Region: `eu-west-1` / West EU (Ireland)
- Project status: `ACTIVE_HEALTHY`
- Project database engine: PostgreSQL 17
- Repository linkage: `linked: true`
- Local `supabase/config.toml` project reference: `rtuphtwdhqzbaqyvbgqt`
- Local migration files: 2, in chronological order
- No remote write, reset, repair, or destructive SQL was executed

The authenticated read-only management command was:

```powershell
npm exec supabase -- projects list
```

## CLI Authentication

### CLI availability

The project-local Supabase CLI is installed and verified:

```text
supabase 2.116.0
```

Verified with:

```powershell
npm exec supabase -- --version
```

### Authentication result

The CLI is authenticated.

Read-only project-list check:

```powershell
npm exec supabase -- projects list
```

Confirmed result, with organization details omitted:

```text
name: stride
ref: rtuphtwdhqzbaqyvbgqt
region: eu-west-1
status: ACTIVE_HEALTHY
linked: true
```

No access token was printed or added to any project file.

### Link confirmation

The IPv4 direct-connection link setup was run:

```powershell
npm exec supabase -- link --project-ref rtuphtwdhqzbaqyvbgqt --skip-pooler
```

Result:

```text
project_ref: rtuphtwdhqzbaqyvbgqt
```

This changed local CLI link metadata only. It did not write to the remote database.

## VERIFIED REMOTE

The management/API layer directly verified the target project identity, health, PostgreSQL version, region, and linked state as documented above.

No remote application table, migration row, function, trigger, enum, foreign key, index, RLS policy, grant, or aggregate row count was successfully returned by the authenticated database inspection commands.

The project’s Auth service had also previously responded to the public Auth settings endpoint, but that does not establish the application database schema.

## UNKNOWN / BLOCKED

### Remote Migration History

Authoritative remote migration history could not be inspected because the CLI’s database connection setup fails on this network.

Commands attempted after authentication and link confirmation:

```powershell
npm exec supabase -- migration list --linked
npm exec supabase -- migration list --linked --dns-resolver https
```

Both failed before inspection with:

```text
LegacyDbConfigIpv6Error
IPv6 is not supported on your current network
```

Status:

```text
UNKNOWN / BLOCKED BY CLI IPV6 CONNECTION ERROR
```

No remote migration history was modified or repaired.

### Remote Schema and Database Objects

Authoritative remote schema inspection could not be completed because the CLI’s linked database connection still selects an unsupported IPv6 path. The management/API project listing does not expose the database schema or migration rows needed for this comparison.

| Object | Local migration defines it | Remote authoritative status | Safe conclusion |
| --- | --- | --- | --- |
| `profiles` | YES | UNKNOWN | CLI database connection blocked |
| `user_roles` | YES | UNKNOWN | CLI database connection blocked |
| `products` | YES | UNKNOWN | CLI database connection blocked |
| `orders` | YES | UNKNOWN | CLI database connection blocked |
| `order_items` | YES | UNKNOWN | CLI database connection blocked |
| `reviews` | YES | UNKNOWN | CLI database connection blocked |
| `outlets` | YES | UNKNOWN | CLI database connection blocked |
| `coupons` | YES | UNKNOWN | CLI database connection blocked |
| `newsletter_subscribers` | YES | UNKNOWN | CLI database connection blocked |
| `contact_messages` | YES | UNKNOWN | CLI database connection blocked |

The following remote metadata is also unknown:

- custom enum types
- functions
- triggers
- foreign keys
- RLS policies
- indexes
- grants
- migration history
- non-sensitive row counts
- users and orders

### Prior non-authoritative REST evidence

Before this final verification, anonymous REST checks against the intended project found:

- Auth settings endpoint: HTTP 200
- REST root endpoint without an authenticated REST request: HTTP 401
- all ten expected application table endpoints: HTTP 404 when queried with `limit=0`

Those results are useful indicators, but they are not an authoritative schema inspection. They cannot distinguish with certainty between an empty application schema, unavailable tables, API exposure/configuration differences, or other project state. No private user/order data was queried or printed.

### Remote data and counts

Remote counts for `products`, `outlets`, and `coupons` are unknown. No private user or order records were retrieved.

### Not established by current tooling

- remote migration versions
- remote table names and columns
- remote enums
- remote functions
- remote triggers
- remote foreign keys
- remote indexes and constraints
- remote RLS policies and grants
- remote product, outlet, or coupon counts
- remote user/order existence

## Local Schema

### Migration order

Two local migrations exist in chronological order:

1. `20260827135805_bf59f2ba-5cb6-420e-82c0-423a461bec97.sql`
2. `20260827135848_b06c07f0-76c9-47c3-b72c-f5903ca3a157.sql`

This order is valid by timestamp. The second migration depends on objects created by the first, including `public.reviews` and `public.has_role(...)`.

### Migration 1 inventory

`20260827135805_bf59f2ba-5cb6-420e-82c0-423a461bec97.sql` defines:

- enum `public.app_role` with `admin` and `customer`
- table `profiles`
- table `user_roles`
- function `public.has_role(uuid, public.app_role)`
- function `public.handle_new_user()`
- trigger `on_auth_user_created` on `auth.users`
- table `products`
- sequence `public.order_number_seq`
- table `orders`
- table `order_items`
- table `reviews`
- table `outlets`
- table `newsletter_subscribers`
- table `contact_messages`
- table `coupons`
- primary keys and generated UUID defaults
- unique constraints for product slugs, order numbers, newsletter emails, coupon codes, and user-role pairs
- check constraints for order-item quantities, review ratings, and coupon discount percentages
- foreign keys from profiles/user roles to `auth.users`
- foreign keys from orders to `auth.users`
- foreign keys from order items to orders/products
- foreign keys from reviews to auth users/products
- grants to `anon`, `authenticated`, and `service_role`
- RLS enabled on all ten application tables
- policies for profiles, roles, products, orders, order items, reviews, outlets, newsletter, contact messages, and coupons
- starter data: 12 products, 3 outlets, and 2 coupons

### Migration 2 inventory

`20260827135848_b06c07f0-76c9-47c3-b72c-f5903ca3a157.sql`:

- revokes execution of `handle_new_user()` from `PUBLIC`, `anon`, and `authenticated`
- revokes `has_role()` from `PUBLIC` and `anon`
- grants `has_role()` to `authenticated` and `service_role`
- replaces the public review policy with explicit anonymous and authenticated review-read policies

### Fresh-database assessment

The migrations appear ordered for a fresh database:

- required enum, functions, tables, sequence, and trigger are created before dependent policies and seed inserts
- migration 2 references objects created in migration 1
- foreign-key dependencies are ordered correctly

A real dry-run against the intended remote project was not performed. Fresh-database cleanliness has not been proven against a remote instance, and the seed inserts would create remote data if applied.

## Local vs Remote

| Object | Local | Remote | Action |
| --- | --- | --- | --- |
| `products` | YES | UNKNOWN | CLI database connection blocked |
| `profiles` | YES | UNKNOWN | CLI database connection blocked |
| `user_roles` | YES | UNKNOWN | CLI database connection blocked |
| `orders` | YES | UNKNOWN | CLI database connection blocked |
| `order_items` | YES | UNKNOWN | CLI database connection blocked |
| `reviews` | YES | UNKNOWN | CLI database connection blocked |
| `outlets` | YES | UNKNOWN | CLI database connection blocked |
| `coupons` | YES | UNKNOWN | CLI database connection blocked |
| `newsletter_subscribers` | YES | UNKNOWN | CLI database connection blocked |
| `contact_messages` | YES | UNKNOWN | CLI database connection blocked |
| `app_role` enum | YES | UNKNOWN | CLI database connection blocked |
| `has_role` function | YES | UNKNOWN | CLI database connection blocked |
| `handle_new_user` function | YES | UNKNOWN | CLI database connection blocked |
| `on_auth_user_created` trigger | YES | UNKNOWN | CLI database connection blocked |
| Foreign keys | YES | UNKNOWN | CLI database connection blocked |
| RLS policies | YES | UNKNOWN | CLI database connection blocked |
| Indexes/constraints | YES | UNKNOWN | CLI database connection blocked |
| Migration history | 2 local files | UNKNOWN | CLI database connection blocked |

### Required classification

The remote project cannot be classified authoritatively as `EMPTY`, `PARTIAL`, `MATCHED`, or `DIFFERENT` because the authenticated CLI cannot establish the database connection on this network.

The prior anonymous REST evidence is **consistent with `EMPTY` for the StepNice application schema**, but it is not authoritative. The required safe state is:

```text
UNDETERMINED / BLOCKED BY CLI IPV6 CONNECTION ERROR
```

No classification has been guessed or promoted to a confirmed remote state.

## Migration Safety Assessment

> Is it safe to run `supabase db push` against `rtuphtwdhqzbaqyvbgqt`?

**Based on the authoritative Dashboard evidence that the remote `public` schema is empty, `supabase db push` is appropriate for this target, subject to explicit approval and normal backup/review safeguards.**

Reasons and conditions:

1. The authenticated CLI is linked to the correct project, but its PostgreSQL metadata commands remain blocked by the network IPv6 limitation.
2. The Dashboard SQL Editor evidence supplied for this verification confirms no tables exist in the remote `public` schema and that `public.profiles` does not exist.
3. Remote migration history remains unavailable through the CLI, so the migration-history table should be checked in the Dashboard before execution if it is operationally required.
4. The first local migration contains data-changing seed inserts for 12 products, 3 outlets, and 2 coupons.
5. The local migrations create security-sensitive RLS and role behavior and must be reviewed as the intended initial schema.

`supabase db push` would apply the local migration history, create the StepNice schema and security objects, and insert the starter catalog/outlet/coupon data. It is a write operation and must still wait for explicit approval.

## Final Recommendation

The remote StepNice application schema is confirmed empty by the supplied Dashboard evidence, and the local migrations are ready to apply in chronological order. `supabase db push` is appropriate against `rtuphtwdhqzbaqyvbgqt` after explicit approval, but it was not run in this step.

The CLI IPv6 limitation still prevents independent CLI verification of remote migration history and detailed metadata. Do not use `db reset` or migration repair to resolve that limitation.

## Final Local Migration Inspection

The user supplied authoritative Dashboard SQL Editor evidence that the remote `public` schema contains no rows in `information_schema.tables`, and that `public.profiles` does not exist. The remote StepNice application schema is therefore classified as:

```text
EMPTY
```

The local-only migration inspection found:

- migration files: 2
- execution order: chronological timestamp order
- first migration: `20260827135805_bf59f2ba-5cb6-420e-82c0-423a461bec97.sql`
- second migration: `20260827135848_b06c07f0-76c9-47c3-b72c-f5903ca3a157.sql`
- expected tables: all 10 are created
- RLS: enabled on all 10 application tables
- policies: included for profiles, roles, products, orders, order items, reviews, outlets, newsletter, contact messages, and coupons
- functions: `has_role` and `handle_new_user`
- trigger: `on_auth_user_created` on `auth.users`
- foreign keys: included for profiles, user roles, orders, order items, and reviews
- grants: included for `anon`, `authenticated`, and `service_role` as appropriate
- seed data: 12 products, 3 outlets, and 2 coupons

### Destructive statement review

No destructive table/data statements were found:

- no `DROP TABLE`
- no `TRUNCATE`
- no destructive `ALTER TABLE`
- no `DELETE FROM`
- no data-changing `UPDATE`

Migration 2 contains this policy-only replacement:

```sql
DROP POLICY "reviews public read" ON public.reviews;
```

This is intentional and operates only on the policy created by migration 1 immediately before it. It is not a table, row, schema, or database deletion, but it should be reviewed as part of normal migration approval.

### Local readiness

The local migrations are ready to apply to the confirmed empty StepNice application schema, subject to explicit approval and the normal deployment safeguards. They should be applied in the listed chronological order. The seed inserts will create starter catalog, outlet, and coupon data.

This inspection did not execute `supabase db push`.

## Safety Status

- Authenticated management/API project verification: COMPLETE
- Remote database schema verification: BLOCKED
- Remote migration history verification: BLOCKED
- Remote row-count verification: BLOCKED
- `supabase db push`: NOT RUN
- `supabase db reset`: NOT RUN
- `supabase migration repair`: NOT RUN
- Remote SQL write: NOT RUN
- Destructive SQL: NOT RUN
- Remote data deleted/overwritten: NO
- Local migration files modified: NO
- Application functionality modified: NO
