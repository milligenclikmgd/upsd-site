begin;

create table public.upsd_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('super','manager','editor','viewer')),
  modules text[] not null default '{}',
  can_publish boolean not null default false,
  active boolean not null default true
);
create table public.upsd_documents (
  module text primary key check (module in ('slider','media','projects','activities','organization','directory','reports','statistics','publications')),
  draft jsonb not null,
  published jsonb,
  revision integer not null default 1,
  updated_at timestamptz not null default now()
);
create table public.upsd_audit (
  id bigint generated always as identity primary key,
  actor uuid not null,
  module text not null,
  action text not null,
  happened_at timestamptz not null default now()
);
alter table public.upsd_staff enable row level security;
alter table public.upsd_documents enable row level security;
alter table public.upsd_audit enable row level security;
revoke all on public.upsd_staff, public.upsd_documents, public.upsd_audit from anon, authenticated;
grant select on public.upsd_staff, public.upsd_documents, public.upsd_audit to authenticated;
grant all on public.upsd_staff, public.upsd_documents, public.upsd_audit to service_role;

create function public.upsd_allowed(p_module text, p_action text)
returns boolean language sql stable security definer set search_path = ''
as $$
select exists (
  select 1 from public.upsd_staff
  where user_id = auth.uid() and active and (
    role = 'super' or (
      p_module = any(modules) and (
        p_action = 'read' or
        (p_action = 'write' and role in ('manager','editor')) or
        (p_action = 'publish' and (role = 'manager' or (role = 'editor' and can_publish)))
      )
    )
  )
);
$$;
revoke all on function public.upsd_allowed(text,text) from public;
grant execute on function public.upsd_allowed(text,text) to authenticated;
create policy upsd_staff_self on public.upsd_staff for select to authenticated using (user_id = (select auth.uid()));
create policy upsd_doc_read on public.upsd_documents for select to authenticated using (public.upsd_allowed(module,'read'));
create policy upsd_audit_read on public.upsd_audit for select to authenticated using (public.upsd_allowed(module,'read'));

create function public.upsd_save(p_module text, p_data jsonb, p_revision integer, p_publish boolean)
returns integer language plpgsql security definer set search_path = ''
as $$
declare next_revision integer;
begin
  if not public.upsd_allowed(p_module,case when p_publish then 'publish' else 'write' end) then
    raise exception 'Bu işlem için yetkiniz yok.' using errcode = '42501';
  end if;
  if p_data is null or pg_column_size(p_data) > 1048576 then raise exception 'İçerik boyutu geçersiz.'; end if;
  if p_module = 'slider' then
    if jsonb_typeof(p_data) <> 'array' or jsonb_array_length(p_data) > 50 then raise exception 'Slider listesi geçersiz.'; end if;
    if exists (
      select 1 from jsonb_array_elements(p_data) s
      where jsonb_typeof(s) <> 'object' or coalesce(s->>'desktop','') !~ '^[a-z0-9-]+\.(jpg|png|webp)$'
         or (coalesce(s->>'mobile','') <> '' and s->>'mobile' !~ '^[a-z0-9-]+\.(jpg|png|webp)$')
         or not exists(select from storage.objects where bucket_id = 'upsd-media' and name = s->>'desktop')
         or (coalesce(s->>'mobile','') <> '' and not exists(select from storage.objects where bucket_id = 'upsd-media' and name = s->>'mobile'))
    ) then raise exception 'Bir slider görseli eksik veya geçersiz.'; end if;
  end if;
  if p_revision = 0 then
    insert into public.upsd_documents(module,draft,published) values(p_module,p_data,case when p_publish then p_data end)
    on conflict do nothing returning revision into next_revision;
  else
    update public.upsd_documents set draft = p_data,
      published = case when p_publish then p_data else published end,
      revision = revision + 1, updated_at = now()
    where module = p_module and revision = p_revision returning revision into next_revision;
  end if;
  if next_revision is null then raise exception 'İçerik başka bir oturumda değişti. Yenileyip tekrar deneyin.'; end if;
  insert into public.upsd_audit(actor,module,action) values(auth.uid(),p_module,case when p_publish then 'published' else 'saved' end);
  return next_revision;
end;
$$;
revoke all on function public.upsd_save(text,jsonb,integer,boolean) from public;
grant execute on function public.upsd_save(text,jsonb,integer,boolean) to authenticated;

create function public.upsd_live_slider()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select coalesce(jsonb_agg(slide - 'name' order by position),'[]'::jsonb)
  from public.upsd_documents d,
       jsonb_array_elements(coalesce(d.published,'[]'::jsonb)) with ordinality as entry(slide,position)
  where d.module = 'slider' and slide->'active' = 'true'::jsonb
    and (coalesce(slide->>'start','') = '' or slide->>'start' <= to_char(now() at time zone 'UTC','YYYY-MM-DD"T"HH24:MI'))
    and (coalesce(slide->>'end','') = '' or slide->>'end' > to_char(now() at time zone 'UTC','YYYY-MM-DD"T"HH24:MI'));
$$;
revoke all on function public.upsd_live_slider() from public;
grant execute on function public.upsd_live_slider() to anon, authenticated;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('upsd-media','upsd-media',false,10485760,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy upsd_storage_upload on storage.objects for insert to authenticated with check (
 bucket_id = 'upsd-media' and public.upsd_allowed('slider','write') and name ~ '^[a-z0-9-]+\.(jpg|png|webp)$'
);
create policy upsd_storage_admin_read on storage.objects for select to authenticated using (
 bucket_id = 'upsd-media' and public.upsd_allowed('slider','read')
);
create policy upsd_storage_slider_read on storage.objects for select to anon,authenticated using (
 bucket_id = 'upsd-media' and exists (
   select from jsonb_array_elements(public.upsd_live_slider()) s where name in (s->>'desktop',s->>'mobile')
 )
);

commit;
