-- Fresh Sunrise backend. This migration creates empty application tables; Auth owns credentials.
create extension if not exists pgcrypto;
create type public.app_role as enum ('student','admin','super_admin');
create type public.dossier_kind as enum ('admission','visa','logement','vie_pratique');
create type public.dossier_status as enum ('soumis','en_cours','documents_requis','valide','refuse');
create type public.payment_status as enum ('unpaid','submitted','approved','rejected');
create type public.attachment_kind as enum ('passport','deliverable','supporting','payment_proof');
create type public.notification_kind as enum ('message','status','claimed','deliverable');

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade, email text not null default '', full_name text not null default '', country text,
 date_of_birth date, nationality text, country_of_origin text, country_of_residence text, phone text,
 passport_number text, passport_expiry date, estimated_arrival date, purpose text, purpose_details text,
 account_consent_at timestamptz, created_at timestamptz not null default now()
);
create table public.user_roles (user_id uuid references auth.users(id) on delete cascade, role public.app_role not null default 'student', primary key(user_id,role));
create table public.dossiers (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id), kind public.dossier_kind not null,
 title text not null check(char_length(title) between 2 and 150), details text, status public.dossier_status not null default 'soumis', admin_note text,
 assigned_admin_id uuid references auth.users(id), assigned_at timestamptz, archived_at timestamptz,
 package_id text not null default 'essentiel' check(package_id in ('essentiel','confort','premium')), payment_status public.payment_status not null default 'unpaid',
 payment_reference text, amount_cents integer not null default 0 check(amount_cents >= 0), reason_for_visit text not null default '', travel_plan text not null default '', requested_help text not null default '',
 data_consent_at timestamptz, data_consent_version text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.attachments (
 id uuid primary key default gen_random_uuid(), dossier_id uuid not null references public.dossiers(id) on delete cascade,
 owner_id uuid not null references auth.users(id), name text not null, content_type text not null, size_bytes bigint not null check(size_bytes between 0 and 10485760),
 kind public.attachment_kind not null, storage_path text not null unique, created_at timestamptz not null default now()
);
create table public.messages (id uuid primary key default gen_random_uuid(), dossier_id uuid not null references public.dossiers(id) on delete cascade, sender_id uuid not null references auth.users(id), recipient_id uuid not null references auth.users(id), body text not null check(char_length(body) between 1 and 4000), created_at timestamptz not null default now(), read_at timestamptz);
create table public.notifications (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, dossier_id uuid not null references public.dossiers(id) on delete cascade, kind public.notification_kind not null, text text not null, created_at timestamptz not null default now(), read_at timestamptz);
create table public.contact_requests (id uuid primary key default gen_random_uuid(), full_name text not null, email text not null, country text, profile_type text, pack text, arrival text, message text, handled boolean not null default false, created_at timestamptz not null default now());
create table public.settings (id boolean primary key default true check(id), whatsapp_phone text not null default '', payment_phone text not null default '', payment_name text not null default '', payment_operator text not null default '');
insert into public.settings(id) values(true);
create table public.receipts (id text primary key, dossier_id uuid not null unique references public.dossiers(id), owner_id uuid not null references auth.users(id), owner_name text not null, owner_email text not null, dossier_title text not null, pack_name text not null, amount_cents integer not null, currency text not null default 'USD', issued_at timestamptz not null default now(), method text not null default '', reference text not null default '', processed_by_id uuid references auth.users(id), processed_by_name text, sent_at timestamptz);

create function public.has_role(_user_id uuid,_role public.app_role) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create function public.is_dossier_member(_dossier_id uuid) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.dossiers d where d.id=_dossier_id and (d.user_id=auth.uid() or d.assigned_admin_id=auth.uid() or public.has_role(auth.uid(),'super_admin') or (public.has_role(auth.uid(),'admin') and d.assigned_admin_id is null))) $$;
create function public.on_signup() returns trigger language plpgsql security definer set search_path=public as $$ begin
 insert into public.profiles(id,email,full_name,account_consent_at) values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''),nullif(new.raw_user_meta_data->>'account_consent_at','')::timestamptz);
 insert into public.user_roles(user_id,role) values(new.id,'student'); return new; end $$;
create trigger auth_user_created after insert on auth.users for each row execute function public.on_signup();

alter table public.profiles enable row level security; alter table public.user_roles enable row level security; alter table public.dossiers enable row level security; alter table public.attachments enable row level security; alter table public.messages enable row level security; alter table public.notifications enable row level security; alter table public.contact_requests enable row level security; alter table public.settings enable row level security; alter table public.receipts enable row level security;
create policy profile_read on public.profiles for select to authenticated using(id=auth.uid() or public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
create policy profile_update on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy roles_read on public.user_roles for select to authenticated using(user_id=auth.uid() or public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
create policy dossier_read on public.dossiers for select to authenticated using(user_id=auth.uid() or assigned_admin_id=auth.uid() or public.has_role(auth.uid(),'super_admin') or (public.has_role(auth.uid(),'admin') and assigned_admin_id is null));
create policy dossier_create on public.dossiers for insert to authenticated with check(user_id=auth.uid() and status='soumis' and assigned_admin_id is null);
-- An administrator can change only dossiers assigned to them. The super administrator can manage all dossiers.
create policy dossier_admin_update on public.dossiers for update to authenticated
 using((assigned_admin_id=auth.uid() and public.has_role(auth.uid(),'admin')) or public.has_role(auth.uid(),'super_admin'))
 with check((assigned_admin_id=auth.uid() and public.has_role(auth.uid(),'admin')) or public.has_role(auth.uid(),'super_admin'));
create policy attachments_member on public.attachments for all to authenticated using(public.is_dossier_member(dossier_id)) with check(public.is_dossier_member(dossier_id) and owner_id=auth.uid());
create policy messages_read on public.messages for select to authenticated using(public.is_dossier_member(dossier_id) and (sender_id=auth.uid() or recipient_id=auth.uid()));
create policy messages_send on public.messages for insert to authenticated with check(public.is_dossier_member(dossier_id) and sender_id=auth.uid());
create policy messages_mark_read on public.messages for update to authenticated using(recipient_id=auth.uid()) with check(recipient_id=auth.uid());
create policy notifications_owner on public.notifications for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy contacts_insert on public.contact_requests for insert to anon,authenticated with check(handled=false);
create policy contacts_admin on public.contact_requests for all to authenticated using(public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin')) with check(public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
create policy settings_read on public.settings for select to anon,authenticated using(true);
create policy settings_admin on public.settings for update to authenticated using(public.has_role(auth.uid(),'super_admin')) with check(public.has_role(auth.uid(),'super_admin'));
create policy receipts_read on public.receipts for select to authenticated using(owner_id=auth.uid() or public.is_dossier_member(dossier_id));
create policy receipts_admin_insert on public.receipts for insert to authenticated with check(public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));
create policy receipts_admin_update on public.receipts for update to authenticated using(public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin')) with check(public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin'));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('dossier-files','dossier-files',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
create policy dossier_files_read on storage.objects for select to authenticated using(bucket_id='dossier-files' and public.is_dossier_member(((storage.foldername(name))[1])::uuid));
create policy dossier_files_insert on storage.objects for insert to authenticated with check(bucket_id='dossier-files' and public.is_dossier_member(((storage.foldername(name))[1])::uuid) and (storage.foldername(name))[2]=auth.uid()::text);
create policy dossier_files_delete on storage.objects for delete to authenticated using(bucket_id='dossier-files' and public.is_dossier_member(((storage.foldername(name))[1])::uuid));

-- Atomic claim prevents two administrators from taking the same dossier.
create function public.claim_dossier(_dossier_id uuid) returns public.dossiers
language plpgsql security invoker set search_path=public as $$
declare claimed public.dossiers;
begin
 if not (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin')) then
   raise exception 'Accès administrateur requis';
 end if;
 update public.dossiers set assigned_admin_id=auth.uid(), assigned_at=now(), status='en_cours', updated_at=now()
 where id=_dossier_id and (assigned_admin_id is null or assigned_admin_id=auth.uid())
 returning * into claimed;
 if claimed.id is null then raise exception 'Dossier introuvable ou déjà attribué'; end if;
 return claimed;
end $$;
grant execute on function public.claim_dossier(uuid) to authenticated;

create index dossiers_user_created_idx on public.dossiers(user_id,created_at desc);
create index dossiers_assignee_idx on public.dossiers(assigned_admin_id,status);
create index messages_dossier_created_idx on public.messages(dossier_id,created_at);
create index notifications_user_created_idx on public.notifications(user_id,created_at desc);
create index attachments_dossier_idx on public.attachments(dossier_id,created_at);

-- No public/anonymous reads of profiles or uploaded files. Roles are only managed from trusted SQL/admin tooling.
revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;
revoke insert,delete on public.user_roles from authenticated;
grant select,insert,update on public.profiles to authenticated;
grant select,insert,update on public.dossiers to authenticated;
grant select,insert,update,delete on public.attachments,public.messages,public.notifications to authenticated;
grant insert on public.contact_requests to anon,authenticated;
grant select,update on public.contact_requests,public.settings,public.receipts to authenticated;
