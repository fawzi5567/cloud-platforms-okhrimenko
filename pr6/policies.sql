alter table public.categories enable row level security;
alter table public.tasks enable row level security;

drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories"
on public.categories
for select
to anon
using (true);

drop policy if exists "Public read tasks" on public.tasks;
create policy "Public read tasks"
on public.tasks
for select
to anon
using (true);

-- у проєкті вимкнено автоматичні права для API, тому anon треба явно дати право на читання
grant usage on schema public to anon;
grant select on public.categories, public.tasks to anon;
