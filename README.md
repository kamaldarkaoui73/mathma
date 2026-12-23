# Mathma — فضاؤك للنجاح في الرياضيات

Mathematics learning platform for Moroccan middle-school students and teachers
(**1AC · 2AC · 3AC**), in **Arabic (RTL)** and **French (LTR)**.

> **Status:** Milestone 1 (foundation) + Milestone 2 (admin dashboard) code is
> implemented and builds. **Supabase is not yet configured** in this repository —
> add your real credentials (see [Supabase setup](#supabase-setup)) to activate
> authentication, uploads and published content. Until then the app renders
> setup/empty states and never simulates success.

---

## Tech stack

| Layer      | Choice                                             |
| ---------- | -------------------------------------------------- |
| Framework  | Next.js 15 (App Router) + React 19                 |
| Language   | TypeScript (strict)                                |
| Styling    | Tailwind CSS 3 + custom design tokens              |
| Database   | Supabase PostgreSQL (SQL migrations in `supabase/`) |
| Storage    | Supabase Storage — private bucket `educational-documents` (PDF only, 20 MB) |
| Validation | Zod 3                                              |
| Forms      | React Hook Form (+ `@hookform/resolvers`)          |
| Icons      | lucide-react                                       |

---

## Quick start

Requirements: **Node.js 20+** (tested on 24) and npm.

```bash
npm install
cp .env.example .env.local      # then fill in your Supabase project values
npm run dev                     # http://localhost:3000  → redirects to /ar
```

| Route                          | Description                                              |
| ------------------------------ | -------------------------------------------------------- |
| `/`                            | Redirects to `/ar`                                       |
| `/ar`, `/fr`                   | Homepage                                                 |
| `/ar/student`, `/fr/student`   | Published student documents (lessons, exercises, exams…) |
| `/ar/teacher`, `/fr/teacher`   | Published teacher documents (lesson plans, tests, models)|
| `/ar/admin`, `/fr/admin`       | Admin dashboard (protected; shows setup panel if Supabase missing) |
| `/ar/admin/login`              | Admin login                                              |
| `/ar/admin/documents`          | Documents table: search, filters, pagination, actions    |
| `/ar/admin/documents/new`      | Add document (PDF upload + metadata)                     |
| `/ar/admin/documents/[id]/edit`| Edit metadata / replace PDF                              |
| `/ar/admin/categories`         | Edit categories                                          |
| `/ar/admin/topics`             | Create / edit / delete lessons & topics                  |

### Scripts

```bash
npm run dev        # development server
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint (next/core-web-vitals + next/typescript)
npm run typecheck  # tsc --noEmit
```

---

## Environment variables

Copy `.env.example` → `.env.local`. **Never commit `.env.local`.**

| Variable                        | Public? | Purpose                                                |
| ------------------------------- | ------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`      | yes     | Supabase project URL (Settings → API)                  |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes     | Anon/publishable key — safe because RLS protects data  |
| `NEXT_PUBLIC_SITE_URL`          | yes     | Canonical site URL (metadata, sitemap, auth redirects) |
| `SUPABASE_SERVICE_ROLE_KEY`     | **no**  | Optional, server-only. **Not needed** for normal admin operations; never expose to the browser. |

The app **builds and runs with none of these set** — Supabase helpers detect the
missing configuration, admin pages show the setup panel, admin APIs return
`503 {"ok":false,"error":"unavailable"}`, and public listings show an
"unavailable" state. Nothing is faked.

---

## Supabase setup

You must supply real Supabase values; none are invented in this repo.

1. **Create a project** at [supabase.com](https://supabase.com). Copy from
   *Project Settings → API*: the **Project URL** and the **anon public key**.
2. **Run the migrations** in *SQL Editor* (in order):
   1. `supabase/migrations/0001_initial_schema.sql` — tables, enums, triggers, RLS, legacy buckets, seeded categories.
   2. `supabase/migrations/0003_admin_dashboard.sql` — additive only: bilingual columns (`title_ar`, `title_fr`, `description_ar`, `description_fr`) with safe backfill, `file_bucket`, the private `educational-documents` bucket + RLS policies, and the `published ⇒ free` rule (`NOT VALID` check).
   - `0003` is idempotent and wrapped in a transaction. It **does not drop** any existing column, row, bucket or policy.
   - Rollback script: `supabase/rollbacks/0003_admin_dashboard.down.sql` (removes only what `0003` added; the bucket is deleted only when empty; export new bilingual data first).
3. **Create the admin user** in *Authentication → Users* (email + password).
4. **Promote it to admin**: open `supabase/migrations/0002_admin_bootstrap.sql`, replace
   `admin@example.com` with that user's email, run it. This sets
   `public.profiles.role = 'admin'`.
5. **Create `.env.local`** with the URL, anon key and site URL from step 1.
6. **Restart** `npm run dev` and open `/ar/admin/login` (or `/fr/admin/login`).

> The admin role lives only in the protected `public.profiles.role` column.
> `auth.users.user_metadata` is **never** used for authorization (users can edit
> it). See [Security model](#security-model).

### Storage bucket

`educational-documents` is **private**: PDF only, max 20 MB. Files are stored at
`<level>/<category>/<uuid>.pdf`. There is no public URL; downloads go through
`GET /api/documents/[id]/download`, which checks visibility and redirects to a
short-lived signed URL (60 s). Draft files are readable only by admins.

---

## Admin dashboard

- **Auth:** `/admin/login` → Supabase `signInWithPassword` → verifies
  `profiles.role === 'admin'`; non-admins are signed out immediately.
- **Guard:** `admin/(dashboard)/layout.tsx` calls `checkAdmin()`; every Server
  Action and `/api/admin/*` route handler calls `requireAdminAction()`.
- **Dashboard:** stats (total / published / drafts), recent documents, quick actions.
- **Documents:** table + mobile cards, search across Arabic/French titles &
  descriptions, filters (level, language, category, status, academic year),
  pagination, edit, publish/unpublish, delete with confirmation.
- **Add/Edit document:** React Hook Form + Zod; bilingual title/description;
  level, language, category, topic (filtered by level), academic year
  (default `2025-2026`), status, access type (`free`/`paid`) + price MAD
  (default 0). PDF is required on create, optional replacement on edit. Uploads
  use `XMLHttpRequest` for **real progress** and send multipart form data to
  `POST/PATCH /api/admin/documents`; errors are shown inline.
- **Categories:** edit Arabic/French names, descriptions, order, active flag.
- **Topics:** create / edit / delete lessons per level.

### Document metadata

Arabic title and description, French title and description, level (`1AC`,
`2AC`, `3AC`), language (`ar`/`fr`), category, lesson/topic, academic year,
private bucket + storage path (file URL is never stored — signed URLs are
generated on demand), publication status (`draft`/`published`), access type
(`free`/`paid`), price in MAD (default 0).

**v1 rule:** every published document is free. The server enforces it in Zod,
in the upload route and in the DB CHECK (`documents_published_must_be_free`).
Payments are not implemented.

### Categories (seeded in `0001`)

Students: `lessons` (الدروس والملخصات), `exercises` (التمارين), `homework`
(الفرض المنزلي والفروض المحروسة), `local-exams` (الامتحانات المحلية),
`regional-exams` (الامتحانات الجهوية), `corrections` (التصحيحات وأجوبة التمارين).

Teachers: `lesson-plans` (جذاذات الدروس), `exercise-collections` (سلاسل
التمارين), `supervised-tests` (الفروض المحروسة), `local-exam-models` (نماذج
الامتحانات المحلية), `regional-exam-models` (نماذج الامتحانات الجهوية),
`marking-schemes` (التصحيحات وسلالم التنقيط).

---

## Security model

- **Admin authorization source:** `public.profiles.role` (protected DB roles
  table), read by `public.is_admin()` (`security definer`, fixed `search_path`).
  `auth.users.user_metadata` / `raw_user_meta_data` is **never** used for
  authorization — it is user-writable. `handle_new_user` only uses metadata for
  the display name.
- **Server side:** every admin page, Server Action and `/api/admin/*` handler
  authorizes through `checkAdmin()` / `requireAdminAction()`.
- **Database side (RLS):** `documents` `SELECT` only for `status = 'published'`
  or admins; all writes admin-only; `categories`, `topics`, `profiles` and
  `storage.objects` policies use `is_admin()`. The `protect_profile_role`
  trigger blocks non-admin role changes.
- **Upload validation (server authority):** extension `.pdf`, MIME
  `application/pdf`, size > 0 and ≤ 20 MB, and the `%PDF-` magic bytes read
  from the file. Client checks are only UX.
- **Unpublished documents:** excluded from every public query (explicit
  `status = 'published'` + RLS); the download route returns 404 for drafts unless
  the caller is an admin.
- **No frontend-only authorization.** The UI never decides permissions.
- **Service-role key:** not used by normal admin operations; `src/lib/supabase/admin.ts`
  is `server-only`.

---

## Project structure

```
src/
├─ app/
│  ├─ layout.tsx / globals.css / not-found.tsx / robots.ts / sitemap.ts
│  ├─ [locale]/
│  │  ├─ layout.tsx                  # validates locale
│  │  ├─ (site)/                     # public chrome: Header + Footer
│  │  │  ├─ page.tsx, loading.tsx, error.tsx
│  │  │  ├─ student/page.tsx         # published student documents
│  │  │  └─ teacher/page.tsx         # published teacher documents
│  │  └─ admin/
│  │     ├─ layout.tsx               # noindex
│  │     ├─ login/page.tsx
│  │     └─ (dashboard)/
│  │        ├─ layout.tsx            # checkAdmin() guard + AdminShell
│  │        ├─ page.tsx              # stats + recent
│  │        ├─ documents/{page,new,[id]/edit}
│  │        ├─ categories/page.tsx
│  │        └─ topics/page.tsx
│  └─ api/
│     ├─ admin/documents/route.ts        # POST create (multipart)
│     ├─ admin/documents/[id]/route.ts   # PATCH update / DELETE
│     └─ documents/[id]/download/route.ts# public signed-URL redirect
├─ components/{ui,layout,home,documents,admin}/
├─ i18n/{config,dictionary,admin-dict,server,validation-messages}.ts
├─ lib/
│  ├─ admin/{guard,document-handlers,labels,actions/{auth,documents,taxonomy}}.ts
│  ├─ auth/admin.ts
│  ├─ documents/{queries,access,filters,format}.ts
│  ├─ supabase/{env,client,server,admin,session}.ts
│  ├─ validation/document.ts
│  └─ constants.ts
├─ types/document.ts
└─ middleware.ts              # locale redirect/header, session refresh, admin guard
supabase/
├─ migrations/0001_initial_schema.sql
├─ migrations/0002_admin_bootstrap.sql
├─ migrations/0003_admin_dashboard.sql
└─ rollbacks/0003_admin_dashboard.down.sql
```

---

## Testing checklist

### Without credentials (works now)
- `npm run typecheck`, `npm run lint`, `npm run build` — clean.
- `/ar/admin`, `/fr/admin`, `/ar/admin/login` → setup panel with the exact env vars; no fake stats/forms enabled.
- `POST /api/admin/documents`, `GET /api/documents/[id]/download` → `503` JSON, not success.
- `/ar/student`, `/ar/teacher` → empty/unavailable state (no fake preview documents).

### With Supabase credentials
1. Apply `0001` → `0003`; create the admin user; run `0002` with its email; set `.env.local`.
2. Log in at `/ar/admin/login`; verify redirect when unauthenticated and rejection of a non-admin.
3. Upload a valid PDF; check progress bar, object in `educational-documents`, row created and visible in the table.
4. Reject: non-PDF extension/MIME, > 20 MB, file without `%PDF-` signature.
5. Save/edit bilingual metadata; verify Arabic/French titles on `/ar` and `/fr` public listings.
6. Publish/unpublish: published appears publicly, draft does not; signed download works for published, 404 for draft.
7. Delete a document: row gone and storage object removed.
8. Search (both languages) and filter (level, language, category, status, year), pagination.
9. Create/edit/delete a topic; edit a category; verify the document form topics follow the selected level.
10. Try setting `user_metadata = {"role":"admin"}` on a member account: still `forbidden`, RLS blocks writes.
11. Mobile layout, RTL/LTR, locale switcher.

---

## Milestone 1 legacy notes

The Milestone 1 migration created legacy `documents` / `thumbnails` buckets and
`title` / `description` / `is_free` / `price_mad` columns. These are preserved
by `0003`; new uploads use `educational-documents` and the bilingual columns,
with legacy fields kept in sync for backward compatibility.
