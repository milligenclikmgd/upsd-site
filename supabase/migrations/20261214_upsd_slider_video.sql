begin;

update storage.buckets
set file_size_limit=104857600,
    allowed_mime_types=array['image/jpeg','image/png','image/webp','video/mp4','video/webm']
where id='upsd-media';

drop policy if exists upsd_storage_upload on storage.objects;
create policy upsd_storage_upload on storage.objects for insert to authenticated with check (
 bucket_id = 'upsd-media' and public.upsd_allowed('slider','write')
 and name ~ '^[a-z0-9-]+\.(jpg|png|webp|mp4|webm)$'
);

create or replace function public.upsd_save(p_module text, p_data jsonb, p_revision integer, p_publish boolean)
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
      where jsonb_typeof(s) <> 'object'
         or coalesce(s->>'desktop','') !~ '^[a-z0-9-]+\.(jpg|png|webp|mp4|webm)$'
         or (coalesce(s->>'mobile','') <> '' and s->>'mobile' !~ '^[a-z0-9-]+\.(jpg|png|webp|mp4|webm)$')
         or not exists(select from storage.objects where bucket_id = 'upsd-media' and name = s->>'desktop')
         or (coalesce(s->>'mobile','') <> '' and not exists(select from storage.objects where bucket_id = 'upsd-media' and name = s->>'mobile'))
    ) then raise exception 'Bir slider medyası eksik veya geçersiz.'; end if;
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

commit;
