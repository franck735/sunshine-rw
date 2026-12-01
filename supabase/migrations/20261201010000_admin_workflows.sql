-- Privileged changes are exposed as checked RPCs instead of client-side role writes.
create or replace function public.set_admin_role(_user_id uuid, _enabled boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.has_role(auth.uid(),'super_admin') then
    raise exception 'Seul le super administrateur peut gérer les rôles';
  end if;
  if _user_id=auth.uid() then raise exception 'Le rôle du compte courant ne peut pas être modifié'; end if;
  if _enabled then
    insert into public.user_roles(user_id,role) values(_user_id,'admin') on conflict do nothing;
  else
    delete from public.user_roles where user_id=_user_id and role='admin';
  end if;
end $$;
grant execute on function public.set_admin_role(uuid,boolean) to authenticated;

create or replace function public.decide_dossier_payment(_dossier_id uuid,_approved boolean)
returns void language plpgsql security invoker set search_path=public as $$
declare d public.dossiers; p public.profiles; r public.receipts; admin_name text; receipt_code text;
begin
  if not (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'super_admin')) then
    raise exception 'Accès administrateur requis';
  end if;
  update public.dossiers set payment_status=case when _approved then 'approved'::public.payment_status else 'rejected'::public.payment_status end, updated_at=now()
  where id=_dossier_id and payment_status='submitted'
    and (assigned_admin_id=auth.uid() or public.has_role(auth.uid(),'super_admin'))
  returning * into d;
  if d.id is null then raise exception 'Paiement introuvable, déjà traité ou dossier non attribué'; end if;
  if _approved then
    select * into p from public.profiles where id=d.user_id;
    select full_name into admin_name from public.profiles where id=auth.uid();
    receipt_code := 'SL-'||to_char(now(),'YYYY')||'-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
    insert into public.receipts(id,dossier_id,owner_id,owner_name,owner_email,dossier_title,pack_name,amount_cents,method,reference,processed_by_id,processed_by_name)
    values(receipt_code,d.id,d.user_id,coalesce(p.full_name,''),coalesce(p.email,''),d.title,d.package_id,d.amount_cents,'Mobile money',coalesce(d.payment_reference,''),auth.uid(),admin_name);
  end if;
  insert into public.notifications(user_id,dossier_id,kind,text)
  values(d.user_id,d.id,'status',case when _approved then 'Votre paiement a été confirmé.' else 'Votre justificatif de paiement doit être corrigé puis soumis à nouveau.' end);
end $$;
grant execute on function public.decide_dossier_payment(uuid,boolean) to authenticated;

-- Trigger timestamps and notify administrators when a student submits a dossier.
create or replace function public.touch_dossier() returns trigger language plpgsql set search_path=public as $$
begin new.updated_at=now(); return new; end $$;
create trigger dossier_touch before update on public.dossiers for each row execute function public.touch_dossier();
