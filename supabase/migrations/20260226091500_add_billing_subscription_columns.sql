alter table public.users
  add column if not exists ls_order_id text,
  add column if not exists ls_variant_id text,
  add column if not exists subscription_status text default 'free',
  add column if not exists subscription_renews_at timestamptz,
  add column if not exists subscription_ends_at timestamptz,
  add column if not exists subscription_portal_url text;
