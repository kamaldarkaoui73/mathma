-- ============================================================================
-- Mathma — 0003_admin_dashboard.down.sql  (ROLLBACK for 0003)
--
-- Removes ONLY objects created by 0003_admin_dashboard.sql. Nothing from
-- 0001_initial_schema.sql (legacy columns, buckets, policies) is touched.
--
-- ⚠ WARNING: rolling back drops the bilingual columns (title_ar, title_fr,
--   description_ar, description_fr) and file_bucket. Legacy title/description
--   are preserved, but any bilingual text added after 0003 would be lost.
--   Export/archive those columns first if they contain real content.
--
-- The storage bucket is deleted ONLY when it is empty; otherwise it is left in
-- place and a NOTICE is raised so existing files are never lost.
-- ============================================================================

begin;

-- 1. Published ⇒ free rule
alter table public.documents
  drop constraint if exists documents_published_must_be_free;

-- 2. Storage policies for the new bucket
drop policy if exists "educational_documents_select_published_or_admin" on storage.objects;
drop policy if exists "educational_documents_admin_insert" on storage.objects;
drop policy if exists "educational_documents_admin_update" on storage.objects;
drop policy if exists "educational_documents_admin_delete" on storage.objects;

-- 3. Bucket — only when no objects exist inside (never delete files silently)
do $$
begin
  if exists (select 1 from storage.buckets where id = 'educational-documents') then
    if exists (select 1 from storage.objects where bucket_id = 'educational-documents') then
      raise notice 'Bucket educational-documents is not empty and was kept. Remove its files manually before dropping it.';
    else
      delete from storage.buckets where id = 'educational-documents';
    end if;
  end if;
end $$;

-- 4. Bilingual search index (legacy documents_search_idx is kept)
drop index if exists public.documents_bilingual_search_idx;

-- 5. Added columns
alter table public.documents
  drop constraint if exists documents_file_bucket_not_empty;

alter table public.documents
  drop column if exists title_ar,
  drop column if exists title_fr,
  drop column if exists description_ar,
  drop column if exists description_fr,
  drop column if exists file_bucket;

commit;
