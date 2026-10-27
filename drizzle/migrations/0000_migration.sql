create type public.app_role as enum ('admin', 'student');
create type public.dossier_kind as enum ('admission', 'visa', 'logement', 'vie_pratique');
create type public.dossier_status as enum ('soumis', 'en_cours', 'documents_requis', 'valide', 'refuse');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  country text,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid());
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());

create table public.dossiers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  kind dossier_kind not null,
  title text not null check (char_length(title) between 2 and 150),
  details text check (char_length(details) <= 2000),
  status dossier_status not null default 'soumis',
  admin_note text check (char_length(admin_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.dossiers to authenticated;
grant all on public.dossiers to service_role;
alter table public.dossiers enable row level security;
create policy "student read own" on public.dossiers for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "student create own" on public.dossiers for insert to authenticated with check (user_id = auth.uid() and status = 'soumis' and admin_note is null);
create policy "admin update" on public.dossiers for update to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 255),
  country text check (char_length(country) <= 100),
  profile_type text check (char_length(profile_type) <= 60),
  pack text check (char_length(pack) <= 40),
  arrival text check (char_length(arrival) <= 20),
  message text check (char_length(message) <= 2000),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
grant insert on public.contact_requests to anon, authenticated;
grant select, update on public.contact_requests to authenticated;
grant all on public.contact_requests to service_role;
alter table public.contact_requests enable row level security;
create policy "anyone submit" on public.contact_requests for insert to anon, authenticated with check (handled = false);
create policy "admin read" on public.contact_requests for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin update" on public.contact_requests for update to authenticated using (public.has_role(auth.uid(),'admin'));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'));
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();