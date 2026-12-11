-- Row Level Security policies for ScamShield.
-- Run this AFTER schema.sql in the Supabase SQL Editor.

alter table public.admins enable row level security;
alter table public.analysis_statistics enable row level security;
alter table public.security_events enable row level security;
alter table public.demo_samples enable row level security;
alter table public.application_settings enable row level security;

-- Public visitors: NO direct table access at all.
-- All public reads/writes happen through Netlify Functions using the
-- service-role key, which bypasses RLS.

-- admins: deny everything to anon/authenticated (managed via service role only)
create policy "admins_deny_all" on public.admins
  for all to anon, authenticated using (false) with check (false);

-- analysis_statistics: deny direct access; backend inserts via service role
create policy "stats_deny_all" on public.analysis_statistics
  for all to anon, authenticated using (false) with check (false);

-- security_events: deny direct access
create policy "events_deny_all" on public.security_events
  for all to anon, authenticated using (false) with check (false);

-- demo_samples: allow PUBLIC read of enabled samples only (for potential
-- future client-side use); writes only via service role.
create policy "samples_public_read" on public.demo_samples
  for select to anon, authenticated using (enabled = true);

-- application_settings: deny all direct access (service role only)
create policy "settings_deny_all" on public.application_settings
  for all to anon, authenticated using (false) with check (false);
