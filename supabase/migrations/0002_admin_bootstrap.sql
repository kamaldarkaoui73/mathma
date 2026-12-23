-- ============================================================================
-- Mathma — 0002_admin_bootstrap.sql
--
-- ✋ RUN MANUALLY IN THE SUPABASE SQL EDITOR after creating your admin user
--    in Authentication → Users. Replace the email below with your own.
--
-- Never hard-code credentials in source control; this only promotes an
-- EXISTING auth user to the `admin` role.
-- ============================================================================

update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'admin@example.com'
);

-- Verify:
-- select id, email, role from public.profiles;
