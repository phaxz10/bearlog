-- Enable Row Level Security on the two public tables that were missing it.
--
-- Tables in the `public` schema are exposed through Supabase's auto-generated
-- REST API. Without RLS, any holder of the public anon key (which ships in the
-- deployed frontend by design) can read/write every row. The other app tables
-- (users, projects, changelog_posts, subscribers) already enable RLS; this
-- migration closes the gap on waitlist and reactions.

-- waitlist: written only by the marketing API route using the Supabase
-- service-role key (see app/api/waitlist/route.ts), which bypasses RLS.
-- Enabling RLS with no policy means the anon/authenticated roles can no longer
-- read or modify waitlist rows, while the server-side insert keeps working.
alter table public.waitlist enable row level security;

-- reactions: emoji reactions on changelog posts.
-- * Owners may manage reactions on posts that belong to their own projects.
--   This mirrors the existing "Users manage their own posts" policy and is
--   required by the project/post deletion flows in
--   app/dashboard/[slug]/settings/actions.ts.
-- * Reactions on published posts are publicly readable so counts can be shown
--   on the public changelog.
-- No public INSERT policy is defined because no public "add reaction" path
-- exists yet; add a scoped `with check (...)` policy when one does.
alter table public.reactions enable row level security;

drop policy if exists "Users manage reactions on their posts" on public.reactions;
create policy "Users manage reactions on their posts"
on public.reactions
for all
using (
  post_id in (
    select posts.id
    from public.changelog_posts posts
    join public.projects projects on projects.id = posts.project_id
    where projects.user_id = auth.uid()
  )
);

drop policy if exists "Anyone can read reactions on published posts" on public.reactions;
create policy "Anyone can read reactions on published posts"
on public.reactions
for select
using (
  post_id in (
    select posts.id
    from public.changelog_posts posts
    where posts.status = 'published'
  )
);
