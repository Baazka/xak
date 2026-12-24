# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

QVerify is a web system for financial audits ("Санхүүгийн аудитын цахим систем"). It is built on top of the **TailAdmin Pro (Next.js)** template. UI text, error messages and code comments are mostly in **Mongolian**, so keep new user-facing strings in Mongolian to match.

Stack: Next.js 16 (App Router, React 19), TypeScript, Tailwind CSS v4, PostgreSQL via raw `pg` (no ORM), JWT auth (`jose` / `jsonwebtoken`), nodemailer, exceljs.

## Commands

```bash
npm install            # use --legacy-peer-deps if peer-dep errors occur
npm run dev            # next dev --webpack (webpack, not turbopack)
npm run build
npm run lint           # eslint . (next/core-web-vitals + next/typescript, double quotes enforced)
npm run format         # prettier --write .
npm run format:check
```

There is no test suite.

Prettier settings: double quotes, semicolons, 2 spaces, `printWidth: 100`, `trailingComma: es5`, LF line endings. Use the `@/*` path alias for `src/*`.

Required `.env` vars: `PGUSER`, `PGHOST`, `PGDATABASE`, `PGPASSWORD`, `PGPORT`, `JWT_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.

## Architecture

### Code layout
The unused TailAdmin demo pages and components were removed (the pre-removal state is tagged `v2.2.0-legacy`). Some remaining components in `src/components` still come from the template and are reused as UI primitives. The application code lives in:
- `src/app/(admin)/(new-pages)/*`: app pages (audit, auditadd, helpdesk, invoices / invoices_new, notifications, profile, user / userAdmin, wallet, xakorg, xakorg_contract)
- `src/app/(admin)/(home)/dashboard{Admin,Helpdesk,User,XakAdmin}`: role-specific dashboards
- `src/app/(audit)/auditDetail/[id]`: the audit workspace
- `src/app/(full-width-pages)/(auth)`: sign-in, OTP, set/reset password
- `src/app/api/*`: all backend logic
- `src/components/audit`, `src/components/refs`, `src/components/ui/tableMain`, `src/lib`, `src/context`, `src/app/config`

### Auth flow
- Login (`api/auth/login`) sets an `access_token` cookie (JWT, 1h) and a `refresh_token` cookie. `src/lib/buildJwtPayload.ts` builds the JWT payload (`src/lib/jwtPayload.ts`). It carries user, organization (`org_*`), `user_level_id`, `activeRole`, `roles`, and `permissions`.
- `src/proxy.ts` is the Next 16 middleware. It skips `/api`, lets `publicRoutes` (`app/config/auth.ts`) through, verifies the JWT, and enforces `ROUTE_ROLE_MAP` (`app/config/roleHome.ts`).
- Roles are `GOD | ADMIN | HELPDESK | SUPERUSER | USER`, and each has a home dashboard in `ROLE_HOME_MAP`. After login the user lands on the home of their `activeRole` (from `level_name`). There is no role switching (removed).
- The root layout reads the user server-side (`lib/auth.ts#getCurrentUser`) and passes it to `AuthProvider`.
- Client code must call APIs through `fetchWithAuth` (`lib/fetchWithAuth.ts`). On a 401 it calls `/api/auth/refresh` once, retries the request, and redirects to `/signin` if the retry also fails.

### API route pattern
Route handlers are wrapped in `withAuth` (`lib/withAuth.ts`), which verifies the cookie and passes the decoded `JwtPayload` as `user`:

```ts
export const GET = withAuth(async (req: NextRequest, user: JwtPayload, { params }) => { ... });
```

- Permission checks use `requirePermission(user.permissions, [...])`, which throws `"FORBIDDEN"`. The `"*"` permission is a wildcard. Many routes have this call commented out.
- Data scoping is done by hand. When `user.user_level_id > 2`, queries are restricted to `user.org_id`; lower levels (admin-side) see all organizations.
- SQL is written inline with `db.query` / `db.connect()` from `lib/db.ts`. Use `$n` placeholders for values. Sort columns are checked against a `SORTABLE_COLUMNS` whitelist before they are put into `ORDER BY`.
- List endpoints share a convention: `page`, `limit`, `search`, `sortBy`, `sortOrder` query params. Many resources also have `/meta` (dropdown or reference data) and `/export` (Excel via exceljs) subroutes. Reference lookups are under `api/refs/*`.
- Table-name conventions: `reg_*` for registers or entities (`reg_users_new`, `reg_aud_org`, `reg_invoices`, `reg_transactions`), `ref_*` for lookup tables, and `audit_*` for audit data.

### Sidebar / menu
`src/app/config/menu.ts` (`MENU_CONFIG`) defines the navigation. Each item has optional `roles` and `permissions`, and `src/layout/AppSidebar.tsx` filters items against the current user. To add a page, add its entry here.

### Audit module (core domain)
- An audit is created with the multi-step wizard in `components/audit/AuditForm.tsx` (StepOne/Two/Three), served from `(new-pages)/auditadd`.
- `auditDetail/[id]` loads the audit's form list from `api/audit/audit_forms/sidebar`. Forms are grouped by `form_stage`, and `components/AuditContent.tsx` switches on `form_code` to render `forms/FormXXX.tsx`.
- Each numbered form (101 to 401) has a matching `api/audit/formXXX` route (some also have `/meta` or `/detail` / `/operation` subroutes). Rows in `audit_forms` link an audit (`form_aud_id`) to a form definition in `ref_audit_form` (`form_list_id`).
- Adding a new form means: create the form component, add a `case` in `AuditContent.tsx`, add the API route, and add the `ref_audit_form` row in the database.
- Shared form features: comments (`audit_forms/comments`), status confirmation (`audit_forms/confirmation`), a change log (`audit_forms/formLog`), and risk (`api/audit/risk`).
- File uploads (`api/files/upload`) are written to local disk at `uploads/<auditId>/`, which is gitignored. Downloads and deletes go through `api/files/{download,delete}/[id]`.

### SVGs
SVG imports become React components via `@svgr/webpack` (configured for both webpack and turbopack in `next.config.ts`). Use `import x from "./a.svg?url"` to get a URL instead. Icons are re-exported from `src/icons`.
