# Potter Overseas

A Next.js App Router site for wholesale packaging enquiries. The public catalogue, staff editor, PDF endpoints and enquiries use the same PostgreSQL database. No checkout or prices are enabled.

## Run locally

Use Node 22.23 or newer with npm. On Windows use npm.cmd if PowerShell blocks npm.ps1. From this directory run the following commands.

```sh
npm ci
npm run import
npm run dev
```

Open http://localhost:3000. For a production preview use `npm run build` and `npm start`. Windows selects the version-matched WebAssembly SWC package in next.config.mjs because the native module was blocked on the development machine. Both commands select webpack. On other platforms the native compiler is preferred.

Without DATABASE_URL a single local server uses embedded PostgreSQL in .local/database. The first request creates and seeds the database if necessary. Stop the server before opening that directory with an import command. Use a separate PG_LOCAL path for each independent test instance. Never run multiple local processes against one embedded directory. Keep .local and environment files private. Local data does not transfer automatically to a host.

## Staff accounts

No default credentials are shipped. With the local server stopped, run these commands in PowerShell 7. Use a unique password of at least 14 characters. Changing the role to sales creates an enquiry-only staff account.

```powershell
$env:STAFF_EMAIL = Read-Host 'Staff email'
$env:STAFF_ROLE = 'admin'
$env:STAFF_PASSWORD = Read-Host 'New passphrase' -MaskInput
try { npm.cmd run import } finally { Remove-Item Env:STAFF_PASSWORD, Env:STAFF_EMAIL, Env:STAFF_ROLE }
```

The same command resets an existing account and invalidates its sessions. Credentials are hashed using scrypt. Restrict shell access to trusted operators. Sign in at /admin. See [the staff guide](docs/ADMIN.md).

## Deployment

1. Provision a dedicated managed PostgreSQL database with backups. Supabase Postgres or another PostgreSQL provider can be used. Set DATABASE_URL in a protected terminal to the server connection URL with TLS verification. Use the database owner for migration. The server needs owner access or an appropriately scoped role with the required grants and RLS policies. The supplied schema enables row-level security without granting public access. Never expose this database connection to browsers. Use the provider pooler for serverless deployments.
2. Set SITE_URL to the final HTTPS origin without a trailing slash. Copy only the required values from .env.example to a private .env.local for local work or the hosting provider's secrets for production. Run `npm run import` against the empty database once, then provision staff using the command above. Keep STAFF variables out of the deployed app.
3. The initial migration is db/001.sql. The importer runs it transactionally and seeds when settings are absent. To update products from a reviewed JSON array use `npm run import -- data/products.json`. Each record is validated with lib/schema.ts. This replaces fields and child lists for matching IDs, including media and publication flags. Back up edits first. Missing IDs in the file do not delete products. Create referenced categories and include linked accessories in the database or the same file.
4. Deploy the repository root as a Node.js Next.js project on Vercel or a Node host with npm ci, npm run build and npm start. Configure DATABASE_URL, SITE_URL and mail settings before go-live. Vercel without DATABASE_URL fails closed. Do not deploy the local embedded database to ephemeral storage. Use a trusted reverse proxy that overwrites the configured IP_HEADER. The default is x-vercel-forwarded-for. Without a trusted IP source requests share a fallback rate limit. Ensure /admin and /api are never cached by an upstream proxy. Use HTTPS and configure DNS on the actual company domain through its owner.
5. Configure RESEND_API_KEY, MAIL_FROM from a verified sender, and SALES_EMAIL. Each enquiry creates two outbox rows in the same transaction. The server attempts both deliveries through Resend with stable idempotency keys. Missing credentials or a failed response leave the rows pending. Retry through the dashboard. Provider acceptance does not prove inbox delivery. Test both inboxes with an authorised address before launch. Newsletter subscription records consent only, with no automatic campaign.
6. Optional GA_ID, GTM_ID and GOOGLE_VERIFICATION enable tracking and site verification. Configure GTM triggers for product_view, catalogue_download, add_to_enquiry, sample_request, enquiry_submission and whatsapp_click. Analytics scripts load after opt-in. Use one measurement path per event, disable automatic collection of form fields and URL query strings in analytics settings, and review the deployed consent flow. Keep admin pages isolated from tags.
7. Review [open business decisions](docs/REVIEW.md) and [checks](docs/TESTING.md). Configure backups and periodic restore tests, limit access to enquiries, set a retention policy and schedule removal of expired sessions and rate-limit records. Back up assets with the database. Test a staging restore before schema changes. Use a controlled rollback to the previous build and database snapshot if needed.

## Project map

- app/[[...path]] handles server-rendered public routes and metadata. The HTML sitemap and XML sitemap include published records.
- app/shell.tsx owns shared navigation, the local basket, consent and dialogs. app/catalog.tsx, app/forms.tsx and app/home.tsx implement the buying journey. Design tokens are in app/site.css. English copy is split between lib/seed.ts, product data and public components. Additional locales still require translation and routing.
- app/stage.tsx lazy loads COBE and app/three.tsx. GSAP controls scroll sequencing. The hero opens with a still and product hotspots. Additional slides use interactive scenes. The mobile and reduced-motion versions use stills and manual step selection.
- lib/db.ts provides server-only queries, transactional writes and migrations. app/api implements forms, staff authentication, files, downloads and editing. Uploaded assets are database-backed. RLS denies unprivileged database clients. The app additionally enforces staff roles per request.
- [Research, verification and licences](docs/REVIEW.md) and [testing details](docs/TESTING.md) cover assumptions and known limitations.
