# Mathma — Progress

Legend: ✅ done · 🟡 partial / scaffolded · ⬜ not started · ⏳ pending real Supabase credentials

## Milestone 1 — Foundation (complete)

- ✅ Next.js 15 + React 19 + TypeScript strict + Tailwind 3 + ESLint 9 setup
- ✅ Design system (navy/turquoise tokens, UI primitives, `DocumentCard`, RTL/LTR)
- ✅ i18n: `ar` (RTL) + `fr` (LTR) dictionaries with compile-time key parity; `/` → `/ar`
- ✅ Responsive bilingual homepage; `loading.tsx`, `error.tsx`, `not-found.tsx`, `robots.ts`, `sitemap.ts`, `icon.svg`
- ✅ Supabase clients (`env`, `client`, `server`, `admin` server-only, `session`), middleware (locale + session refresh + admin guard)
- ✅ Migrations `0001_initial_schema.sql` (tables, enums, triggers, RLS, buckets, seeded categories) and `0002_admin_bootstrap.sql`
- ✅ `npm install`, `npm run typecheck`, `npm run lint`, `npm run build` clean

---

## Milestone 2 — Complete admin dashboard (code complete; Supabase not yet configured)

### 1. Database & storage (SQL ready, not applied)
- ✅ `supabase/migrations/0003_admin_dashboard.sql` — **additive only**, transactional, idempotent:
  - `title_ar`, `title_fr`, `description_ar`, `description_fr` added and safely backfilled from legacy `title`/`description` by row language (fallback to legacy so no row becomes unreadable); legacy columns kept and kept in sync by the app
  - `file_bucket` column (legacy rows → `documents`, new default `educational-documents`)
  - private bucket `educational-documents` (PDF only, 20 MB) + RLS policies using `public.is_admin()` / published check; legacy buckets and policies untouched
  - `documents_published_must_be_free` CHECK (`NOT VALID`) enforcing the v1 rule that published documents are free
  - bilingual GIN search index (legacy index kept)
- ✅ `supabase/rollbacks/0003_admin_dashboard.down.sql` — removes only what `0003` added; bucket dropped only if empty
- ✅ `.env.example` documents the exact required variables; no credentials invented

### 2. Domain layer
- ✅ `src/types/document.ts` — bilingual fields, `fileBucket`, `accessType` support, row mappers, `localizeDocument` fallback chain
- ✅ `src/lib/constants.ts` — `ACCESS_TYPES`, `PDF_UPLOAD.bucket = "educational-documents"`, `SIGNED_URL_TTL_SECONDS`, `ADMIN_PAGE_SIZE`
- ✅ `src/lib/validation/document.ts` — bilingual metadata schema (RHF-friendly `documentMetadataFields` + transformed `documentMetadataSchema`), free/paid price rules, published ⇒ free rule; existing PDF validation reused
- ✅ `src/lib/documents/queries.ts` — `getPublishedDocuments`, `getAdminDocuments` (search across 4 bilingual fields + filters + pagination), `getAdminDocumentById`, `getAdminStats`, `getCategories`, `getTopics`, `createSignedDocumentUrl`
- ✅ `src/lib/admin/document-handlers.ts` — server-side PDF read + `%PDF-` signature check, metadata parsing, row mapping, storage upload/remove helpers
- ✅ `src/lib/admin/guard.ts` — `requireAdminAction()` (wraps `requireAdmin()` → `profiles.role`)
- ✅ `src/lib/admin/labels.ts` — localized category/topic labels

### 3. Server actions & route handlers
- ✅ `src/lib/admin/actions/auth.ts` — `signInAdmin` (Zod → `signInWithPassword` → verifies `profiles.role === 'admin'`, signs out non-admins), `signOutAdmin`
- ✅ `src/lib/admin/actions/documents.ts` — `setDocumentStatus` (blocks publishing paid docs), `deleteDocument` (row then storage object, reports partial failure)
- ✅ `src/lib/admin/actions/taxonomy.ts` — `updateCategory`, `createTopic`, `updateTopic`, `deleteTopic`
- ✅ `POST /api/admin/documents` — multipart create: admin guard → metadata validation → PDF validation (`%PDF-`, MIME, extension, size) → upload to private bucket → insert (rollback upload on failure)
- ✅ `PATCH /api/admin/documents/[id]` — metadata update, optional PDF replacement (upload new → update row → remove old; cleanup on failure)
- ✅ `DELETE /api/admin/documents/[id]` — row + storage object safely
- ✅ `GET /api/documents/[id]/download` — published only (admins may preview drafts); short-lived signed URL redirect; 404 for drafts/unknown

### 4. Admin UI (Arabic RTL + French LTR)
- ✅ Route group: `(site)` layout for public chrome; admin gets its own shell
- ✅ `/admin/login` — RHF + Zod login form; setup panel when Supabase is missing
- ✅ `(dashboard)/layout.tsx` — `checkAdmin()` guard (redirect unauthenticated, access-denied for forbidden, setup panel when unavailable/config missing)
- ✅ `AdminShell` — responsive sidebar/drawer, locale switcher, admin email, logout
- ✅ Dashboard home — stats (total / published / drafts), recent documents, quick actions
- ✅ Documents page — search + filters (level, language, category, status, academic year), table + mobile cards, pagination, edit, publish/unpublish, delete confirmation
- ✅ Add / Edit pages — full bilingual form, level, language, category, topic filtered by level, academic year, status, access type + price, PDF upload with real `XMLHttpRequest` progress, inline + server errors
- ✅ Categories manager — edit bilingual names/descriptions, order, active
- ✅ Topics manager — create / edit / delete per level, filter by level
- ✅ `src/i18n/admin-dict.ts` — full admin dictionary in `ar` + `fr` (compile-time parity)

### 5. Public website integration
- ✅ `student/page.tsx` and `teacher/page.tsx` — real published-document listings with level/language/category filters, pagination, empty and not-configured states; fake preview documents removed
- ✅ `DocumentCard` — localized title/description with fallback; signed-URL download link for published docs
- ✅ Drafts never returned publicly (explicit `status = 'published'` + RLS); download route rejects drafts

### 6. Security
- ✅ Admin authorization from `public.profiles.role` only (via `checkAdmin()` / `requireAdmin()` and RLS `public.is_admin()`); `user_metadata` never used for authorization
- ✅ Every admin page, Server Action and `/api/admin/*` handler guarded server-side
- ✅ RLS policies for documents/categories/topics/profiles/storage (admin-only writes, published-only public reads)
- ✅ PDF MIME/extension/size + `%PDF-` signature validated on the server; 20 MB limit
- ✅ Private bucket + short-lived signed URLs; service-role key not required and `server-only`
- ✅ Uploaded object removed if the DB insert fails; old object removed only after successful replace

### 7. Verification
- ✅ `npm run typecheck` — 0 errors
- ✅ `npm run lint` — 0 errors, 0 warnings
- ✅ `npm run build` — compiled successfully (admin, login, documents, categories, topics, public listings and API routes present)
- ✅ Dev-server smoke tests **without credentials**: `/ar`, `/fr`, `/ar|fr/student`, `/ar|fr/teacher`, `/ar|fr/admin`, `/ar|fr/admin/login` → 200; `/` → 307 `/ar`; admin pages show the setup panel with the exact env vars; `POST /api/admin/documents` and download API → `503 {"ok":false,"error":"unavailable"}`; public listings show the "unavailable" state; `/ar` → `dir="rtl"`, `/fr` → `dir="ltr"`
- ⏳ **Supabase is NOT configured** — live tests pending real credentials (see below)

### 8. Pending — requires your real Supabase credentials
1. ⬜ Create Supabase project; run `0001` → `0003` migrations; create admin user in Auth; run `0002` with its email; add `.env.local` values.
2. ⬜ Verify real admin login, redirects and non-admin rejection.
3. ⬜ Live upload test (progress, stored object, invalid-PDF rejections), edit, publish/unpublish, delete + storage cleanup.
4. ⬜ Verify published docs appear on `/ar|fr/student` and `/ar|fr/teacher`; drafts stay hidden; signed download works and draft download returns 404.
5. ⬜ Verify bilingual search, filters, pagination, topic/category management.
6. ⬜ Privilege-escalation check: setting `user_metadata.role = 'admin'` on a member must not grant access (RLS + trigger + `checkAdmin()`).
7. ⬜ Mobile layout and RTL/LTR walkthrough in a browser.

### 9. Docs
- ✅ `README.md` — setup, Supabase steps, routes, admin features, security model, testing checklist
- ✅ `PROGRESS.md` (this file)

---

## Milestone 3 — Future (reserved, not started)

- ⬜ Paid individual documents: activate `accessType = 'paid'` + price, payment provider, entitlements, signed URLs gated by purchase (v1 explicitly blocks publishing paid documents)
- ⬜ Thumbnail uploads in the admin form (legacy `thumbnails` bucket/policies preserved)
- ⬜ Automated tests (Vitest for validation/queries/access rules; Playwright for RTL/LTR + admin flow)
- ⬜ Rate limiting on admin login; view/download analytics; teacher accounts; student bookmarks
- ⬜ Deployment env vars and Supabase redirect URLs
