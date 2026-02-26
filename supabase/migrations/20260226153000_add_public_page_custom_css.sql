alter table public.projects
add column if not exists public_page_custom_css text default '';
