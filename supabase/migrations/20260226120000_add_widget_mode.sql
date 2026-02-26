alter table public.projects
add column if not exists widget_mode text not null default 'floating';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'projects_widget_mode_check'
  ) then
    alter table public.projects
    add constraint projects_widget_mode_check
    check (widget_mode in ('floating', 'slot'));
  end if;
end
$$;
