-- ============================================================================
-- Mathma — 0003_admin_dashboard.sql
--
-- Adds the admin dashboard backend support WITHOUT dropping or rewriting any
-- existing column, table, row, bucket or policy:
--
--   1. Bilingual metadata columns (title_ar, title_fr, description_ar,
--      description_fr) with a safe backfill from the legacy `title` /
--      `description` columns, which are KEPT and remain synchronized by the app.
--   2. `file_bucket` so each row knows which private bucket holds its PDF.
--      Existing rows are backfilled to the legacy 'documents' bucket; new
--      uploads go to the new private 'educational-documents' bucket.
--   3. Private Storage bucket 'educational-documents' (PDF only, 20 MB) and
--      its RLS policies. Admin checks always use public.is_admin() (the
--      protected public.profiles.role column) — never user_metadata.
--   4. A NOT VALID CHECK enforcing that published documents are free in v1.
--      NOT VALID keeps legacy rows from blocking the migration while still
--      constraining every new/updated row.
--
-- Idempotent and wrapped in a transaction. Reversible via
-- supabase/rollbacks/0003_admin_dashboard.down.sql.
-- ============================================================================

begin;

-- ───────────────────── 1. Bilingual metadata (additive)  ────────────────────

alter table public.documents
  add column if not exists title_ar        text,
  add column if not exists title_fr        text,
  add column if not exists description_ar  text,
  add column if not exists description_fr  text;

comment on column public.documents.title_ar is
  'Arabic title. Legacy `title` is kept in sync for backwards compatibility.';
comment on column public.documents.title_fr is
  'French title. Legacy `title` is kept in sync for backwards compatibility.';
comment on column public.documents.description_ar is
  'Arabic description. Legacy `description` is kept in sync for backwards compatibility.';
comment on column public.documents.description_fr is
  'French description. Legacy `description` is kept in sync for backwards compatibility.';

-- Backfill: put the legacy text into the column matching the row's language.
update public.documents
set title_ar       = coalesce(title_ar, title),
    description_ar = coalesce(description_ar, description)
where language = 'ar';

update public.documents
set title_fr       = coalesce(title_fr, title),
    description_fr = coalesce(description_fr, description)
where language = 'fr';

-- Guarantee every existing row stays readable in both languages: any column
-- still NULL falls back to the legacy value. No row is lost or hidden.
update public.documents
set title_ar       = coalesce(title_ar, title),
    title_fr       = coalesce(title_fr, title),
    description_ar = coalesce(description_ar, description),
    description_fr = coalesce(description_fr, description)
where title_ar is null
   or title_fr is null
   or description_ar is null
   or description_fr is null;

-- Additional search index over the bilingual columns. The legacy
-- `documents_search_idx` is intentionally kept (no drops).
create index if not exists documents_bilingual_search_idx
  on public.documents using gin (
    to_tsvector(
      'simple',
      coalesce(title_ar, '') || ' ' || coalesce(title_fr, '') || ' ' ||
      coalesce(description_ar, '') || ' ' || coalesce(description_fr, '')
    )
  );

-- ───────────────────── 2. Storage bucket reference on rows  ─────────────────

alter table public.documents
  add column if not exists file_bucket text;

-- Existing rows pointed into the legacy private 'documents' bucket (0001).
update public.documents
set file_bucket = 'documents'
where file_bucket is null;

alter table public.documents
  alter column file_bucket set default 'educational-documents';

alter table public.documents
  alter column file_bucket set not null;

comment on column public.documents.file_bucket is
  'Private Storage bucket holding file_path. Legacy rows use ''documents''; new uploads use ''educational-documents''.';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'documents_file_bucket_not_empty'
      and conrelid = 'public.documents'::regclass
  ) then
    alter table public.documents
      add constraint documents_file_bucket_not_empty
      check (char_length(file_bucket) > 0);
  end if;
end $$;

-- ───────────────────── 3. Private 'educational-documents' bucket  ───────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('educational-documents', 'educational-documents', false, 20971520, array['application/pdf'])
on conflict (id) do nothing;

-- Policies for the new bucket only. Access is decided by public.is_admin()
-- (protected profiles.role) or by the document being PUBLISHED. Drafts stay
-- private. Legacy buckets and their policies are untouched.

drop policy if exists "educational_documents_select_published_or_admin" on storage.objects;
create policy "educational_documents_select_published_or_admin"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'educational-documents'
    and (
      public.is_admin()
      or exists (
        select 1
        from public.documents d
        where d.file_bucket = 'educational-documents'
          and d.file_path = storage.objects.name
          and d.status = 'published'
      )
    )
  );

drop policy if exists "educational_documents_admin_insert" on storage.objects;
create policy "educational_documents_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'educational-documents' and public.is_admin());

drop policy if exists "educational_documents_admin_update" on storage.objects;
create policy "educational_documents_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'educational-documents' and public.is_admin())
  with check (bucket_id = 'educational-documents' and public.is_admin());

drop policy if exists "educational_documents_admin_delete" on storage.objects;
create policy "educational_documents_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'educational-documents' and public.is_admin());

-- ───────────────────── 4. Published ⇒ free (v1 business rule)  ──────────────

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'documents_published_must_be_free'
      and conrelid = 'public.documents'::regclass
  ) then
    alter table public.documents
      add constraint documents_published_must_be_free
      check (not (status = 'published' and is_free = false))
      not valid;
  end if;
end $$;

commit;
