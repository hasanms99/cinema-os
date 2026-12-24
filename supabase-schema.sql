create table if not exists public.shared_profiles (
  id text primary key check (char_length(id) between 1 and 80),
  profile_data jsonb not null
    check (jsonb_typeof(profile_data) = 'object')
    check (octet_length(profile_data::text) < 1000000)
);

alter table public.shared_profiles enable row level security;

grant select, insert, update, delete
  on public.shared_profiles to anon;

drop policy if exists "Anyone can read shared profiles"
  on public.shared_profiles;
create policy "Anyone can read shared profiles"
  on public.shared_profiles for select to anon
  using (true);

drop policy if exists "Anyone can add shared profiles"
  on public.shared_profiles;
create policy "Anyone can add shared profiles"
  on public.shared_profiles for insert to anon
  with check (true);

drop policy if exists "Anyone can update shared profiles"
  on public.shared_profiles;
create policy "Anyone can update shared profiles"
  on public.shared_profiles for update to anon
  using (true) with check (true);

drop policy if exists "Anyone can delete shared profiles"
  on public.shared_profiles;
create policy "Anyone can delete shared profiles"
  on public.shared_profiles for delete to anon
  using (true);
