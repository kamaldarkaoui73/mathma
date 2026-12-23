-- ============================================================================
-- Mathma — 0001_initial_schema.sql
-- Scalable content model for the Mathma educational platform.
--
-- Design notes
--  * Educational content is stored in `documents`; one row per PDF.
--  * `categories` and `topics` are admin-managed lookup tables.
--  * `is_free` + `price_mad` are reserved for the future paid-document phase.
--    Milestone 1 is 100% free: `is_free` defaults to true and a CHECK forces
--    free documents to have no price.
--  * Row Level Security (RLS) is the single source of truth for access:
--      - Anyone may read PUBLISHED documents, categories and topics.
--      - Drafts, and all writes, are restricted to administrators.
--      - The `documents` Storage bucket is PRIVATE: files are only served via
--        short-lived signed URLs created by the server for visible documents.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ───────────────────────────────  Enums  ────────────────────────────────────

create type public.education_level as enum ('1AC', '2AC', '3AC');
create type public.content_language as enum ('ar', 'fr');
create type public.audience as enum ('student', 'teacher');
create type public.document_status as enum ('draft', 'published');
create type public.user_role as enum ('admin', 'member');

-- ───────────────────────────────  Profiles  ─────────────────────────────────

-- One row per auth.users record. `role` decides who can access /admin.
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  role        public.user_role not null default 'member',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'User profiles. Only admins can modify the role column (see RLS).';

-- Prevent privilege escalation: a user may update their own profile but never
-- their `role`. The trigger keeps the new value equal to the old value for
-- non-admin callers. (Defined after the RLS section below for readability.)

-- ──────────────────────────────  Categories  ────────────────────────────────

create table public.categories (
  slug            text primary key
                    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  audience        public.audience not null,
  name_ar         text not null,
  name_fr         text not null,
  description_ar  text,
  description_fr  text,
  sort_order      integer not null default 0,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

comment on table public.categories is 'Document categories, e.g. lessons, exercises, regional-exams.';

-- ────────────────────────────────  Topics  ──────────────────────────────────

create table public.topics (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique
                    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  level           public.education_level not null,
  title_ar        text not null,
  title_fr        text not null,
  description_ar  text,
  description_fr  text,
  sort_order      integer not null default 0,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

comment on table public.topics is 'Lessons / themes belonging to a level (e.g. "Les nombres rationnels", "الحساب الحرفي").';

create index topics_level_idx on public.topics (level);

-- ───────────────────────────────  Documents  ────────────────────────────────

create table public.documents (
  id              uuid primary key default gen_random_uuid(),
  title           text not null check (char_length(title) between 3 and 160),
  description     text not null default '' check (char_length(description) <= 2000),
  level           public.education_level not null,
  language        public.content_language not null,
  category_slug   text not null references public.categories (slug) on update cascade on delete restrict,
  topic_id        uuid references public.topics (id) on delete set null,
  academic_year   text not null check (academic_year ~ '^[0-9]{4}-[0-9]{4}$'),

  -- Storage object paths (inside PRIVATE buckets, never public URLs).
  file_path       text not null,
  file_size_bytes bigint check (file_size_bytes is null or file_size_bytes > 0),
  thumbnail_path  text,

  -- Reserved for the future paid-document phase. Everything is free in v1.
  is_free         boolean not null default true,
  price_mad       numeric(10, 2) check (price_mad is null or price_mad >= 0),

  status          public.document_status not null default 'draft',
  created_by      uuid references auth.users (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  published_at    timestamptz,

  -- A free document must not have a price; a paid one must have a positive price.
  constraint documents_price_consistency check (
    (is_free and price_mad is null) or (not is_free and price_mad is not null and price_mad > 0)
  )
);

comment on table public.documents is 'Every educational PDF document: lessons, exercises, exams, corrections…';
comment on column public.documents.file_path is 'Object path inside the private "documents" Storage bucket.';
comment on column public.documents.is_free is 'Reserved: v1 is entirely free. Paid documents will set is_free = false and price_mad > 0.';

create index documents_status_idx on public.documents (status);
create index documents_level_language_idx on public.documents (level, language);
create index documents_category_idx on public.documents (category_slug);
create index documents_topic_idx on public.documents (topic_id);
create index documents_academic_year_idx on public.documents (academic_year);
create index documents_created_at_idx on public.documents (created_at desc);

-- Simple full-text search across title + description (used by the admin search).
create index documents_search_idx on public.documents using gin (
  to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, ''))
);

-- ─────────────────────────────  updated_at helper  ──────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger documents_set_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create trigger topics_set_updated_at
  before update on public.topics
  for each row execute function public.set_updated_at();

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Sets `published_at` the first time a document becomes published and clears
-- it if the document is moved back to draft.
create or replace function public.sync_published_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'published' and (old.status is distinct from 'published') then
    new.published_at = coalesce(new.published_at, now());
  elsif new.status = 'draft' then
    new.published_at = null;
  end if;
  return new;
end;
$$;

create trigger documents_sync_published_at
  before insert or update of status on public.documents
  for each row execute function public.sync_published_at();

-- ────────────────────────  Admin helper (SECURITY DEFINER)  ─────────────────

-- Avoids recursive RLS lookups on `profiles` from other policies.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

-- New auth.users → profile row (role defaults to 'member').
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent non-admins from changing their own role.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only administrators can change roles';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ─────────────────────────  Row Level Security (RLS)  ───────────────────────

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.topics enable row level security;
alter table public.documents enable row level security;

-- profiles: a user reads/updates their own row; admins read all rows.
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- categories: public read of active categories, admin full access.
create policy "categories_select_active_public"
  on public.categories for select
  to anon, authenticated
  using (is_active or public.is_admin());

create policy "categories_admin_insert" on public.categories for insert to authenticated with check (public.is_admin());
create policy "categories_admin_update" on public.categories for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "categories_admin_delete" on public.categories for delete to authenticated using (public.is_admin());

-- topics: same model as categories.
create policy "topics_select_active_public"
  on public.topics for select
  to anon, authenticated
  using (is_active or public.is_admin());

create policy "topics_admin_insert" on public.topics for insert to authenticated with check (public.is_admin());
create policy "topics_admin_update" on public.topics for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "topics_admin_delete" on public.topics for delete to authenticated using (public.is_admin());

-- documents: the ONLY rows visible to the public are PUBLISHED ones.
create policy "documents_select_published_public"
  on public.documents for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

create policy "documents_admin_insert" on public.documents for insert to authenticated with check (public.is_admin());
create policy "documents_admin_update" on public.documents for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "documents_admin_delete" on public.documents for delete to authenticated using (public.is_admin());

-- ────────────────────────  Storage buckets & policies  ──────────────────────

-- Private buckets. Files are never publicly accessible; access is granted
-- through RLS policies below (and, for end users, via short-lived signed URLs
-- generated server-side only for documents they are allowed to see).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('documents', 'documents', false, 20971520, array['application/pdf']),
  ('thumbnails', 'thumbnails', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Authenticated users can read a document file only when a matching PUBLISHED
-- document row exists (drafts stay private).
create policy "storage_documents_select_published"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'documents'
    and exists (
      select 1 from public.documents d
      where d.file_path = storage.objects.name
        and d.status = 'published'
    )
  );

create policy "storage_thumbnails_select_published"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'thumbnails'
    and exists (
      select 1 from public.documents d
      where d.thumbnail_path = storage.objects.name
        and d.status = 'published'
    )
  );

-- Only administrators can upload, replace or delete files.
create policy "storage_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id in ('documents', 'thumbnails') and public.is_admin());

create policy "storage_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id in ('documents', 'thumbnails') and public.is_admin());

create policy "storage_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('documents', 'thumbnails') and public.is_admin());

-- ───────────────────────────────  Seed data  ────────────────────────────────

-- Default categories mirror `CATEGORY_DEFINITIONS` in src/lib/constants.ts.
insert into public.categories (slug, audience, name_ar, name_fr, sort_order) values
  ('lessons',             'student', 'الدروس والملخصات',           'Cours et résumés',            1),
  ('exercises',           'student', 'التمارين',                    'Exercices',                   2),
  ('homework',            'student', 'الفرض المنزلي والفروض المحروسة', 'Devoirs et devoirs surveillés', 3),
  ('local-exams',         'student', 'الامتحانات المحلية',          'Examens locaux',              4),
  ('regional-exams',      'student', 'الامتحانات الجهوية',          'Examens régionaux',           5),
  ('corrections',         'student', 'التصحيحات وأجوبة التمارين',   'Corrigés et réponses',        6),
  ('lesson-plans',        'teacher', 'جذاذات الدروس',               'Fiches pédagogiques',         1),
  ('exercise-collections','teacher', 'سلاسل التمارين',              'Séries d''exercices',         2),
  ('supervised-tests',    'teacher', 'الفروض المحروسة',             'Devoirs surveillés',          3),
  ('local-exam-models',   'teacher', 'نماذج الامتحانات المحلية',    'Modèles d''examens locaux',   4),
  ('regional-exam-models','teacher', 'نماذج الامتحانات الجهوية',    'Modèles d''examens régionaux',5),
  ('marking-schemes',     'teacher', 'التصحيحات وسلالم التنقيط',    'Corrigés et barèmes',         6)
on conflict (slug) do nothing;
