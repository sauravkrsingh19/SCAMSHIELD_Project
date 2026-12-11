-- Performance indexes for ScamShield analytics queries.
-- Run AFTER schema.sql (order relative to policies.sql does not matter).

create index if not exists idx_analysis_stats_created_at
  on public.analysis_statistics (created_at desc);

create index if not exists idx_analysis_stats_verdict
  on public.analysis_statistics (verdict);

create index if not exists idx_analysis_stats_category
  on public.analysis_statistics (category);

create index if not exists idx_analysis_stats_type
  on public.analysis_statistics (analysis_type);

create index if not exists idx_security_events_created_at
  on public.security_events (created_at desc);

create index if not exists idx_security_events_type
  on public.security_events (event_type);

create index if not exists idx_security_events_ip_hash
  on public.security_events (ip_hash);

create index if not exists idx_demo_samples_enabled_order
  on public.demo_samples (enabled, sort_order);
