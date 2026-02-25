do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'post_category'
      and n.nspname = 'public'
  ) then
    create type public.post_category as enum ('feature', 'fix', 'improvement', 'other');
  end if;
end
$$;

do $$
begin
  if not exists (
    select 1
    from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'post_status'
      and n.nspname = 'public'
  ) then
    create type public.post_status as enum ('draft', 'published');
  end if;
end
$$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  is_pro boolean default false,
  ls_customer_id text,
  ls_subscription_id text,
  onboarding_completed boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  widget_position text default 'bottom-right',
  widget_color text default '#1E40AF',
  widget_text text default 'What''s New',
  widget_custom_css text,
  is_pro_branding_removed boolean default false,
  custom_domain text unique,
  custom_domain_verified boolean default false,
  email_api_key text,
  email_api_provider text default 'resend',
  is_private boolean default false,
  private_password text,
  created_at timestamptz default now()
);

create table if not exists public.changelog_posts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  body text,
  category public.post_category default 'other',
  status public.post_status default 'draft',
  published_at timestamptz default now(),
  view_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  email text not null,
  unsub_token text not null,
  created_at timestamptz default now(),
  unique (project_id, email)
);

create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.changelog_posts(id) on delete cascade,
  emoji text not null,
  fingerprint text,
  created_at timestamptz default now()
);

create index if not exists idx_posts_project
  on public.changelog_posts(project_id, status, published_at desc);

create index if not exists idx_subscribers_project
  on public.subscribers(project_id);

create index if not exists idx_projects_slug
  on public.projects(slug);

create index if not exists idx_projects_domain
  on public.projects(custom_domain);

alter table public.users enable row level security;
alter table public.projects enable row level security;
alter table public.changelog_posts enable row level security;
alter table public.subscribers enable row level security;

drop policy if exists "Users can only see their own data" on public.users;
create policy "Users can only see their own data"
on public.users
for all
using (auth.uid() = id);

drop policy if exists "Users manage their own projects" on public.projects;
create policy "Users manage their own projects"
on public.projects
for all
using (auth.uid() = user_id);

drop policy if exists "Users manage their own posts" on public.changelog_posts;
create policy "Users manage their own posts"
on public.changelog_posts
for all
using (
  project_id in (
    select id
    from public.projects
    where user_id = auth.uid()
  )
);

drop policy if exists "Anyone can read published posts" on public.changelog_posts;
create policy "Anyone can read published posts"
on public.changelog_posts
for select
using (status = 'published');
