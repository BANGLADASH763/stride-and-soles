# Supabase Migration Plan

## Current Frontend Project

The intended production Supabase project is:

```text
rtuphtwdhqzbaqyvbgqt
```

The local frontend now points to the HTTPS Supabase API URL for that project:

```text
https://rtuphtwdhqzbaqyvbgqt.supabase.co
```

`src/integrations/supabase/client.ts` reads:

- `VITE_SUPABASE_URL`, falling back to `SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`, falling back to `SUPABASE_PUBLISHABLE_KEY`

The existing publishable key was preserved and was not printed or replaced. The requested variable name `VITE_SUPABASE_ANON_KEY` is not used by this client.

Local `.env` corrections made:

- `VITE_SUPABASE_URL` set to the HTTPS API URL
- `VITE_SUPABASE_PROJECT_ID` set to the project reference only
- `SUPABASE_URL` aligned to the HTTPS API URL
- `SUPABASE_PROJECT_ID` set to the project reference
- existing `VITE_SUPABASE_PUBLISHABLE_KEY` left unchanged
- database connection credentials removed from the local `SUPABASE_URL` value

No remote database operation was performed.

## Current CLI Project

The local Supabase CLI configuration is now:

```toml
project_id = "rtuphtwdhqzbaqyvbgqt"
```

Before correction, it referenced `gnovcvhpiveyemlufccd`.

The Supabase CLI was installed as a project-local development dependency using the official npm package:

```text
supabase 2.116.0
```

Verification succeeded with:

```powershell
npm exec supabase -- --version
```

No database command was run during installation.

## Remote Database State

### Inspection performed

Read-only anonymous REST checks were performed against:

```text
https://rtuphtwdhqzbaqyvbgqt.supabase.co
```

The API/Auth availability checks returned:

- `/auth/v1/settings`: HTTP 200
- `/rest/v1/`: HTTP 401 without an authenticated REST request

The following application table endpoints all returned HTTP 404 when queried with `limit=0` using the existing publishable key:

- `products`
- `outlets`
- `coupons`
- `reviews`
- `orders`
- `order_items`
- `profiles`
- `user_roles`
- `newsletter_subscribers`
- `contact_messages`

No row data was printed or collected.

### Interpretation

The evidence is consistent with the intended project being new/empty with respect to the local application schema, because Auth is reachable but all ten expected public tables returned not-found responses. However, this is not a complete authoritative schema inspection.

The following remote facts remain unverified:

- exact remote table definitions
- remote functions and triggers
- remote RLS policies and grants
- remote migration history
- private `auth.users` row count
- exact reason for each REST 404

### CLI linking status

The standard link command was attempted:

```powershell
npm exec supabase -- link --project-ref rtuphtwdhqzbaqyvbgqt
```

It did not complete because the CLI requires authentication:

```text
Access token not provided. Supply an access token by running `supabase login` or setting the `SUPABASE_ACCESS_TOKEN` environment variable.
```

No access token was supplied, and no credentials were placed in source files or reports.

## Local Migration State

Two local migration files exist:

1. `20260827135805_bf59f2ba-5cb6-420e-82c0-423a461bec97.sql`
2. `20260827135848_b06c07f0-76c9-47c3-b72f-f5903ca3a157.sql`

Together they define:

- `profiles`
- `user_roles`
- `products`
- `orders`
- `order_items`
- `reviews`
- `outlets`
- `coupons`
- `newsletter_subscribers`
- `contact_messages`
- `public.app_role` enum
- `public.order_number_seq` sequence
- `public.has_role(...)` security-definer helper function
- `public.handle_new_user()` trigger function
- `on_auth_user_created` trigger on `auth.users`
- primary keys, unique constraints, check constraints, and foreign keys
- RLS policies for user ownership, public reads, submissions, and admin operations
- grants for `anon`, `authenticated`, and `service_role`
- starter data for 12 products, 3 outlets, and 2 coupons

The local migrations do not seed users, orders, order items, reviews, newsletter subscribers, or contact messages.

## Schema Differences

### Confirmed differences or risks

| Area | Local state | Remote evidence | Assessment |
| --- | --- | --- | --- |
| Project reference | `rtuphtwdhqzbaqyvbgqt` after local correction | Intended project is `rtuphtwdhqzbaqyvbgqt` | Aligned locally |
| Application tables | 10 tables defined by migrations | All 10 tested endpoints returned 404 | Strong indication schema is absent or not exposed |
| Products | Table plus 12 seed rows | Endpoint returned 404 | Not present/available through tested API |
| Outlets | Table plus 3 seed rows | Endpoint returned 404 | Not present/available through tested API |
| Coupons | Table plus 2 seed rows | Endpoint returned 404 | Not present/available through tested API |
| Auth service | Local trigger depends on `auth.users` | Auth settings returned 200 | Auth service exists; trigger/schema not verified |
| RLS/policies | Fully defined locally | Not inspectable anonymously | Unknown |
| Functions/triggers | Defined locally | Not inspectable anonymously | Unknown |
| Migration history | 2 local files | CLI link/auth unavailable | Unknown |

### Classification

Based on available evidence, the project is most likely:

```text
A. Empty/new with respect to the StepNice application schema
```

This must be confirmed with authenticated CLI inspection before applying migrations. It is not safe to assume that a 404 response proves the entire database is empty.

## Required Environment Changes

Completed locally:

- use `https://rtuphtwdhqzbaqyvbgqt.supabase.co` as the frontend/server Supabase URL
- keep the existing publishable key under `VITE_SUPABASE_PUBLISHABLE_KEY`
- align `supabase/config.toml` to `rtuphtwdhqzbaqyvbgqt`
- remove the database connection string from `SUPABASE_URL`

Still recommended:

- keep `.env` out of source control
- rotate the database password that was previously present in `.env` if it was exposed or committed
- add a safe `.env.example` containing variable names only, never keys or passwords
- decide whether `SUPABASE_PUBLISHABLE_KEY` should also be populated for SSR fallback, without copying secrets into reports
- do not add `VITE_SUPABASE_ANON_KEY` unless the client code is intentionally changed to read it

## Required Migration Steps

The following steps are planned but were not executed:

1. Authenticate the Supabase CLI using the approved secure login flow, such as `supabase login`; do not put the access token in source control or reports.
2. Link the local project to `rtuphtwdhqzbaqyvbgqt` with the standard CLI link command.
3. Run read-only inspection commands to retrieve remote migration history, schema, functions, triggers, policies, grants, and non-sensitive row counts.
4. Compare the remote migration history with the two local migration files.
5. Confirm whether the remote project is empty, partially migrated, or contains an unrelated schema.
6. Review the migration SQL for production suitability, especially the starter inserts and RLS policies.
7. If the remote project is confirmed empty/new and the local migration is approved, apply the migrations through the normal reviewed deployment process.
8. Do not apply migrations until the remote comparison is complete and project ownership/target is confirmed.
9. Regenerate `src/integrations/supabase/types.ts` from the authoritative schema after migration state is settled.
10. Validate anonymous product/outlet reads and authenticated user/admin RLS behavior with separate test accounts.

## Risks

### `supabase db push` risk

It is **not yet safe to run `supabase db push`** based on the evidence currently available.

The CLI is not authenticated, remote migration history is unknown, and the REST checks are not a substitute for authoritative schema inspection. Running `db push` before those checks could:

- create the ten application tables and all related functions, triggers, constraints, grants, and RLS policies
- create the `app_role` enum and `order_number_seq`
- insert 12 products, 3 outlets, and 2 coupons from the local migration
- fail on or conflict with objects that already exist remotely
- leave local and remote migration history inconsistent if the target is not the intended project
- create or alter security behavior without a reviewed remote comparison

`db push` is a write operation even when the local files are known. It was not run.

### Schema/security risks requiring review

- The migration includes starter catalog data, so pushing it changes remote data, not just schema.
- `orders` grants authenticated inserts and relies on RLS; application checkout currently supplies totals client-side, which requires separate business-logic hardening.
- Admin policies depend on `public.has_role()` and the `user_roles` table; these must be verified remotely after migration.
- The account UI currently updates auth metadata rather than the `profiles` table.
- Existing remote objects could differ from the local generated TypeScript types.
- The former database credential in `.env` should be considered compromised if it was shared outside the local machine.

## Rollback/Safety Considerations

Before any future write:

- authenticate and confirm the CLI target explicitly
- capture a read-only remote schema and migration-history snapshot
- back up any existing remote data and schema according to the project’s operational policy
- review whether seed inserts should be separated from production migrations
- use a reviewed migration with explicit rollback/forward-fix planning
- test RLS with anonymous, ordinary authenticated, and admin identities
- do not use `db reset --linked`
- do not run destructive SQL
- do not push until the remote state is confirmed and the migration plan is approved

The local correction is reversible by editing `.env` and `supabase/config.toml`; no remote rollback is currently required because no remote write occurred.

## Safety Status

- Supabase CLI installed locally: yes
- CLI version: `2.116.0`
- Local project config corrected: yes
- Remote link completed: no, blocked by missing CLI authentication
- Remote database write: no
- `supabase db push`: not run
- `supabase db reset --linked`: not run
- Destructive SQL: not run
- Remote data deleted/overwritten: no
- Application functionality modified: no
- Credentials exposed in this report: no
