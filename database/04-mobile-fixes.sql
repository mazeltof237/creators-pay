-- Creators Pay: corrections des profils historiques + medias mobiles.
-- A executer une seule fois dans Supabase SQL Editor apres les migrations 01-03.

-- Les comptes crees avant l'installation du trigger n'avaient pas toujours
-- leur ligne public.profiles : cela provoquait les erreurs FK sur creators,
-- transactions, subscriptions et withdrawals.
insert into public.profiles(id, display_name)
select u.id, coalesce(u.raw_user_meta_data->>'display_name', u.raw_user_meta_data->>'full_name', '')
from auth.users u
on conflict (id) do update
set display_name = case when public.profiles.display_name = '' then excluded.display_name else public.profiles.display_name end;

create or replace function public.create_profile()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id, display_name)
  values(new.id, coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists create_profile_on_signup on auth.users;
create trigger create_profile_on_signup after insert on auth.users
for each row execute function public.create_profile();

-- Stockage public des images de profil et des photos publiees par les createurs.
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('creator-media', 'creator-media', true, 12582912,
        array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do update set public=true, file_size_limit=12582912,
  allowed_mime_types=array['image/jpeg','image/png','image/webp','image/heic'];

drop policy if exists "creator media public read" on storage.objects;
create policy "creator media public read" on storage.objects for select
using (bucket_id='creator-media');
drop policy if exists "creator media owner insert" on storage.objects;
create policy "creator media owner insert" on storage.objects for insert to authenticated
with check (bucket_id='creator-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "creator media owner update" on storage.objects;
create policy "creator media owner update" on storage.objects for update to authenticated
using (bucket_id='creator-media' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='creator-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "creator media owner delete" on storage.objects;
create policy "creator media owner delete" on storage.objects for delete to authenticated
using (bucket_id='creator-media' and (storage.foldername(name))[1]=auth.uid()::text);

-- Une photo est un contenu comme une video, mais avec mediaType='photo'.
-- Le media youtube de compatibilite permet de reutiliser app_snapshot existant.
create or replace function public.app_save_photo(title text, category text, media_url text, description text default '')
returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); cr public.creators; cid text; item jsonb;
begin
  if uid is null then raise exception 'Connexion requise'; end if;
  if exists(select 1 from public.account_status where user_id=uid and suspended) then raise exception 'Compte suspendu'; end if;
  select * into cr from public.creators where owner_id=uid;
  if cr.id is null then raise exception 'Profil créateur requis'; end if;
  if coalesce(length(trim(title)),0) not between 3 and 160 then raise exception 'Le titre doit contenir entre 3 et 160 caracteres'; end if;
  if coalesce(category,'') not in ('Musique','Tech','Cuisine','Business','Humour','Sport') then raise exception 'Categorie invalide'; end if;
  if coalesce(media_url,'') !~ '^https://[^ ]+$' or position('/creator-media/'||uid::text||'/' in media_url)=0 then raise exception 'Image non valide ou non associee a ton compte'; end if;
  cid:=gen_random_uuid()::text;
  item:=jsonb_build_object('id',cid,'creatorId',cr.id,'title',trim(title),'description',left(coalesce(description,''),3000),
    'category',category,'premium',false,'duration','Photo','views',0,
    'status',case when cr.approved then 'publié' else 'brouillon' end,
    'mediaType','photo','mediaUrl',media_url);
  insert into public.contents(id,creator_id,data) values(cid,cr.id,item);
  insert into public.content_media(content_id,youtube_id) values(cid,'jNQXAC9IVRw');
  return jsonb_build_object('ok',true,'id',cid,'status',item->>'status');
end;
$$;
revoke execute on function public.app_save_photo(text,text,text,text) from public, anon;
grant execute on function public.app_save_photo(text,text,text,text) to authenticated;
