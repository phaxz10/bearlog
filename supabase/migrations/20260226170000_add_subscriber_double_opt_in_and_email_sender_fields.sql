alter table public.subscribers
add column if not exists status text not null default 'pending';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'subscribers_status_check'
  ) then
    alter table public.subscribers
    add constraint subscribers_status_check
    check (status in ('pending', 'confirmed'));
  end if;
end
$$;

alter table public.subscribers
add column if not exists confirmation_token text,
add column if not exists confirmed_at timestamptz;

create unique index if not exists idx_subscribers_confirmation_token
on public.subscribers(confirmation_token)
where confirmation_token is not null;

create unique index if not exists idx_subscribers_unsub_token
on public.subscribers(unsub_token);

alter table public.projects
add column if not exists email_from_name text,
add column if not exists email_from_address text;

drop policy if exists "Users manage their own subscribers" on public.subscribers;
create policy "Users manage their own subscribers"
on public.subscribers
for all
using (
  project_id in (
    select id
    from public.projects
    where user_id = auth.uid()
  )
)
with check (
  project_id in (
    select id
    from public.projects
    where user_id = auth.uid()
  )
);
