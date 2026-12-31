create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, display_name text not null default '', avatar_url text not null default '', created_at timestamptz not null default now());
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy own_profile_read on public.profiles for select to authenticated using (id=(select auth.uid()));
create policy own_profile_update on public.profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));
create function public.create_profile() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id,display_name) values(new.id,coalesce(new.raw_user_meta_data->>'display_name',new.raw_user_meta_data->>'full_name','')); return new; end; $$;
revoke execute on function public.create_profile() from public, anon, authenticated;
create trigger create_profile_on_signup after insert on auth.users for each row execute function public.create_profile();