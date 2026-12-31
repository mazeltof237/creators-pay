create type public.app_role as enum ('admin','creator','user');
create table public.user_roles(user_id uuid references auth.users(id) on delete cascade, role public.app_role not null, primary key(user_id,role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy roles_read on public.user_roles for select to authenticated using(user_id=(select auth.uid()));
create function public.has_role(_user_id uuid,_role public.app_role) returns boolean language sql stable security definer set search_path=public as $$select exists(select 1 from public.user_roles where user_id=_user_id and role=_role)$$;
revoke execute on function public.has_role(uuid,public.app_role) from public,anon; grant execute on function public.has_role(uuid,public.app_role) to authenticated,service_role;
create table public.account_status(user_id uuid primary key references public.profiles(id) on delete cascade, suspended boolean not null default false);
grant select on public.account_status to authenticated; grant all on public.account_status to service_role; alter table public.account_status enable row level security;
create policy status_read on public.account_status for select to authenticated using(user_id=(select auth.uid()));
create table public.creators(id text primary key,owner_id uuid unique references public.profiles(id) on delete cascade,data jsonb not null,approved boolean not null default false);
grant select on public.creators to anon,authenticated; grant all on public.creators to service_role; alter table public.creators enable row level security;
create policy creators_anon on public.creators for select to anon using(approved);
create policy creators_read on public.creators for select to authenticated using(approved or owner_id=(select auth.uid()) or (select public.has_role(auth.uid(),'admin')));
create table public.contents(id text primary key,creator_id text not null references public.creators(id) on delete cascade,data jsonb not null);
create index contents_creator on public.contents(creator_id);
grant select on public.contents to anon,authenticated; grant all on public.contents to service_role; alter table public.contents enable row level security;
create policy contents_anon on public.contents for select to anon using(data->>'status'='publié' and creator_id in(select id from public.creators where approved));
create policy contents_read on public.contents for select to authenticated using((data->>'status'='publié' and creator_id in(select id from public.creators where approved)) or creator_id in(select id from public.creators where owner_id=(select auth.uid())) or (select public.has_role(auth.uid(),'admin')));
create table public.content_media(content_id text primary key references public.contents(id) on delete cascade,youtube_id text not null check(youtube_id ~ '^[A-Za-z0-9_-]{11}$'));
grant all on public.content_media to service_role; alter table public.content_media enable row level security;
create table public.subscriptions(user_id uuid not null references public.profiles(id) on delete cascade,creator_id text not null references public.creators(id) on delete cascade,offer_id text not null,until timestamptz not null,primary key(user_id,creator_id));
create index subscriptions_creator on public.subscriptions(creator_id);
grant select on public.subscriptions to authenticated; grant all on public.subscriptions to service_role; alter table public.subscriptions enable row level security;
create policy subscriptions_read on public.subscriptions for select to authenticated using(user_id=(select auth.uid()));
create table public.transactions(id uuid primary key default gen_random_uuid(),user_id uuid not null references public.profiles(id) on delete cascade,creator_id text not null references public.creators(id),request_id uuid not null,data jsonb not null,created_at timestamptz not null default now(),unique(user_id,request_id));
create index transactions_user_date on public.transactions(user_id,created_at desc); create index transactions_creator_date on public.transactions(creator_id,created_at desc);
grant select on public.transactions to authenticated; grant all on public.transactions to service_role; alter table public.transactions enable row level security;
create policy transactions_read on public.transactions for select to authenticated using(user_id=(select auth.uid()) or creator_id in(select id from public.creators where owner_id=(select auth.uid())) or (select public.has_role(auth.uid(),'admin')));
create table public.withdrawals(id uuid primary key default gen_random_uuid(),user_id uuid not null references public.profiles(id) on delete cascade,amount integer not null check(amount>=5000),status text not null default 'en cours' check(status in('en cours','payé')),created_at timestamptz not null default now());
create index withdrawals_user_date on public.withdrawals(user_id,created_at desc);
grant select on public.withdrawals to authenticated; grant all on public.withdrawals to service_role; alter table public.withdrawals enable row level security;
create policy withdrawals_read on public.withdrawals for select to authenticated using(user_id=(select auth.uid()) or (select public.has_role(auth.uid(),'admin')));
create table public.platform_settings(id boolean primary key default true check(id),commission numeric not null default .15 check(commission between 0 and .40),fee_rate numeric not null default .02 check(fee_rate between 0 and .1),demo_mode boolean not null default true);
grant select on public.platform_settings to anon,authenticated; grant all on public.platform_settings to service_role; alter table public.platform_settings enable row level security;
create policy settings_read on public.platform_settings for select to anon,authenticated using(true);
insert into public.platform_settings(id) values(true);
insert into public.creators(id,data,approved) values ('amina','{"id":"amina","name":"Amina Beats","handle":"@aminabeats","avatar":"https://api.dicebear.com/9.x/notionists/svg?seed=Amina&backgroundColor=c0aede,b6e3f4,d1d4f9,ffd5dc","cover":"9bZkp7q19f0","category":"Musique","bio":"Productrice afro-urbaine à Douala. Masterclasses, making-of et sessions studio exclusives.","subscribers":12840,"verified":true,"offers":[{"id":"amina-m","label":"Fan","price":1500,"period":"mois","perks":["Sessions studio exclusives","Accès anticipé aux sons"]},{"id":"amina-y","label":"Fan annuel","price":15000,"period":"an","perks":["Tout l''offre Fan","2 mois offerts","Live mensuel privé"]}]}'::jsonb,true);
insert into public.creators(id,data,approved) values ('kevin','{"id":"kevin","name":"Kevin Codes","handle":"@kevincodes","avatar":"https://api.dicebear.com/9.x/notionists/svg?seed=Kevin&backgroundColor=c0aede,b6e3f4,d1d4f9,ffd5dc","cover":"kJQP7kiw5Fk","category":"Tech","bio":"Développeur mobile. Je t''apprends React Native et Supabase de zéro à la mise en production.","subscribers":8420,"verified":true,"offers":[{"id":"kevin-m","label":"Apprenant","price":2500,"period":"mois","perks":["Cours vidéo complets","Code source des projets"]},{"id":"kevin-y","label":"Pro","price":25000,"period":"an","perks":["Tout l''offre Apprenant","Revue de code mensuelle"]}]}'::jsonb,true);
insert into public.creators(id,data,approved) values ('mama','{"id":"mama","name":"Chez Mama Ndolé","handle":"@mamandole","avatar":"https://api.dicebear.com/9.x/notionists/svg?seed=Mama&backgroundColor=c0aede,b6e3f4,d1d4f9,ffd5dc","cover":"OPf0YbXqDm0","category":"Cuisine","bio":"Recettes camerounaises authentiques, du ndolé au poulet DG, pas à pas.","subscribers":21300,"verified":true,"offers":[{"id":"mama-m","label":"Gourmet","price":1000,"period":"mois","perks":["Recettes premium","Fiches PDF"]}]}'::jsonb,true);
insert into public.creators(id,data,approved) values ('serge','{"id":"serge","name":"Serge Business","handle":"@sergebiz","avatar":"https://api.dicebear.com/9.x/notionists/svg?seed=Serge&backgroundColor=c0aede,b6e3f4,d1d4f9,ffd5dc","cover":"RgKAFK5djSk","category":"Business","bio":"Entrepreneuriat en Afrique centrale : lancer, financer et faire grandir son activité.","subscribers":5630,"verified":false,"offers":[{"id":"serge-m","label":"Entrepreneur","price":3000,"period":"mois","perks":["Études de cas","Modèles de business plan"]}]}'::jsonb,true);
insert into public.creators(id,data,approved) values ('tchop','{"id":"tchop","name":"Tchop & Rire","handle":"@tchoprire","avatar":"https://api.dicebear.com/9.x/notionists/svg?seed=Tchop&backgroundColor=c0aede,b6e3f4,d1d4f9,ffd5dc","cover":"fJ9rUzIMcZQ","category":"Humour","bio":"Sketchs du quotidien camerounais. Le bonus du vendredi est réservé aux abonnés.","subscribers":40210,"verified":true,"offers":[{"id":"tchop-m","label":"Rieur","price":500,"period":"mois","perks":["Sketchs bonus","Bêtisiers"]}]}'::jsonb,true);
insert into public.contents(id,creator_id,data) values ('c1','amina','{"id":"c1","creatorId":"amina","title":"Session studio : créer un beat afro en 20 min","premium":true,"duration":"21:04","views":18200,"description":"Un contenu exclusif à découvrir sur Creators Pay.","category":"Musique","status":"publié"}'::jsonb);
insert into public.content_media(content_id,youtube_id) values ('c1','9bZkp7q19f0');
insert into public.contents(id,creator_id,data) values ('c2','amina','{"id":"c2","creatorId":"amina","title":"Mes 5 plugins indispensables","premium":false,"duration":"08:12","views":42100,"description":"Un contenu exclusif à découvrir sur Creators Pay.","category":"Musique","status":"publié"}'::jsonb);
insert into public.content_media(content_id,youtube_id) values ('c2','hT_nvWreIhg');
insert into public.contents(id,creator_id,data) values ('c3','kevin','{"id":"c3","creatorId":"kevin","title":"React Native : ton premier écran","premium":false,"duration":"14:30","views":9800,"description":"Un contenu exclusif à découvrir sur Creators Pay.","category":"Tech","status":"publié"}'::jsonb);
insert into public.content_media(content_id,youtube_id) values ('c3','kJQP7kiw5Fk');
insert into public.contents(id,creator_id,data) values ('c4','kevin','{"id":"c4","creatorId":"kevin","title":"Paiement Mobile Money de A à Z","premium":true,"duration":"38:15","views":6100,"description":"Un contenu exclusif à découvrir sur Creators Pay.","category":"Tech","status":"publié"}'::jsonb);
insert into public.content_media(content_id,youtube_id) values ('c4','dQw4w9WgXcQ');
insert into public.contents(id,creator_id,data) values ('c5','mama','{"id":"c5","creatorId":"mama","title":"Le vrai ndolé de grand-mère","premium":false,"duration":"12:47","views":88400,"description":"Un contenu exclusif à découvrir sur Creators Pay.","category":"Cuisine","status":"publié"}'::jsonb);
insert into public.content_media(content_id,youtube_id) values ('c5','OPf0YbXqDm0');
insert into public.contents(id,creator_id,data) values ('c6','mama','{"id":"c6","creatorId":"mama","title":"Poulet DG façon restaurant","premium":true,"duration":"16:20","views":23500,"description":"Un contenu exclusif à découvrir sur Creators Pay.","category":"Cuisine","status":"publié"}'::jsonb);
insert into public.content_media(content_id,youtube_id) values ('c6','jNQXAC9IVRw');
insert into public.contents(id,creator_id,data) values ('c7','serge','{"id":"c7","creatorId":"serge","title":"Financer son projet sans banque","premium":true,"duration":"27:02","views":4300,"description":"Un contenu exclusif à découvrir sur Creators Pay.","category":"Business","status":"publié"}'::jsonb);
insert into public.content_media(content_id,youtube_id) values ('c7','RgKAFK5djSk');
insert into public.contents(id,creator_id,data) values ('c8','tchop','{"id":"c8","creatorId":"tchop","title":"Quand le taxi refuse ta destination","premium":false,"duration":"04:51","views":310000,"description":"Un contenu exclusif à découvrir sur Creators Pay.","category":"Humour","status":"publié"}'::jsonb);
insert into public.content_media(content_id,youtube_id) values ('c8','fJ9rUzIMcZQ');
insert into public.contents(id,creator_id,data) values ('c9','tchop','{"id":"c9","creatorId":"tchop","title":"Bonus du vendredi : le mariage","premium":true,"duration":"09:33","views":52000,"description":"Un contenu exclusif à découvrir sur Creators Pay.","category":"Humour","status":"publié"}'::jsonb);
insert into public.content_media(content_id,youtube_id) values ('c9','CevxZvSJLk8');create function public.app_snapshot() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare uid uuid:=auth.uid(); admin boolean:=false; result jsonb;
begin
 if uid is not null then admin:=public.has_role(uid,'admin'); end if;
 if exists(select 1 from public.account_status where user_id=uid and suspended) then return jsonb_build_object('suspended',true); end if;
 select jsonb_build_object(
 'creators',coalesce((select jsonb_agg(data || jsonb_build_object('approved',approved,'ownerId',owner_id)) from (select * from public.creators where approved or owner_id=uid or admin order by id limit 200) c),'[]'::jsonb),
 'contents',coalesce((select jsonb_agg(c.data || jsonb_build_object('youtubeId',case when (c.data->>'premium')::boolean=false or cr.owner_id=uid or admin or exists(select 1 from public.subscriptions s where s.user_id=uid and s.creator_id=c.creator_id and s.until>now()) then m.youtube_id else '' end,'thumbnailId',cr.data->>'cover')) from (select c.* from public.contents c join public.creators cr on cr.id=c.creator_id where ((c.data->>'status'='publié' and cr.approved) or cr.owner_id=uid or admin) order by c.id limit 200) c join public.creators cr on cr.id=c.creator_id join public.content_media m on m.content_id=c.id),'[]'::jsonb),
 'subs',coalesce((select jsonb_agg(jsonb_build_object('creatorId',creator_id,'offerId',offer_id,'until',until)) from public.subscriptions where user_id=uid and until>now()),'[]'::jsonb),
 'txs',coalesce((select jsonb_agg(data || jsonb_build_object('id',id,'userId',user_id)) from (select t.* from public.transactions t where t.user_id=uid or admin or t.creator_id in(select id from public.creators where owner_id=uid) order by created_at desc limit 200) t),'[]'::jsonb),
 'withdrawals',coalesce((select jsonb_agg(jsonb_build_object('id',id,'userId',user_id,'amount',amount,'status',status,'date',created_at)) from (select * from public.withdrawals where user_id=uid or admin order by created_at desc limit 200) w),'[]'::jsonb),
 'users',case when admin then coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'suspended',coalesce(s.suspended,false),'roles',(select coalesce(jsonb_agg(role),'[]'::jsonb) from public.user_roles where user_id=p.id))) from (select * from public.profiles order by created_at desc limit 200) p left join public.account_status s on s.user_id=p.id),'[]'::jsonb) else '[]'::jsonb end,
 'myCreatorId',(select id from public.creators where owner_id=uid),
 'isAdmin',admin,'commission',commission,'feeRate',fee_rate,'demoMode',demo_mode,'suspended',false)
 into result from public.platform_settings where id;
 return result;
end $$;
revoke execute on function public.app_snapshot() from public; grant execute on function public.app_snapshot() to anon,authenticated;
create function public.app_action(action text,payload jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare uid uuid:=auth.uid(); admin boolean; cr public.creators; settings public.platform_settings; item jsonb; offer jsonb; price integer; comm integer; fees integer; txid uuid; oldtx public.transactions; ok boolean; result jsonb; available integer; amount integer; cid text;
begin
 if uid is null then raise exception 'Connexion requise'; end if;
 if exists(select 1 from public.account_status where user_id=uid and suspended) then raise exception 'Compte suspendu'; end if;
 admin:=public.has_role(uid,'admin');
 select * into settings from public.platform_settings where id;
 if action='become_creator' then
  if coalesce(length(trim(payload->>'name')),0) not between 3 and 80 then raise exception 'Nom invalide'; end if;
  cid:=uid::text;
  item:=jsonb_build_object('id',cid,'name',trim(payload->>'name'),'handle','@createur','avatar','','cover','jNQXAC9IVRw','category','Tech','bio',left(coalesce(payload->>'bio',''),1000),'subscribers',0,'verified',false,'offers',jsonb_build_array(jsonb_build_object('id',cid||'-m','label','Abonné','price',2500,'period','mois','perks',jsonb_build_array('Tous les contenus premium'))));
  insert into public.creators(id,owner_id,data) values(cid,uid,item);
  insert into public.user_roles(user_id,role) values(uid,'creator') on conflict do nothing;
 elsif action in('save_content','toggle_publish','delete_content','update_creator','withdraw') then
  select * into cr from public.creators where owner_id=uid;
  if cr.id is null then raise exception 'Profil créateur requis'; end if;
  if action='update_creator' then
   if coalesce(length(trim(payload->>'name')),0) not between 3 and 80 or coalesce((payload->>'price')::integer,0) not between 100 and 100000 then raise exception 'Profil ou tarif invalide'; end if;
   update public.creators set data=data || jsonb_build_object('name',trim(payload->>'name'),'bio',left(coalesce(payload->>'bio',''),1000),'offers',jsonb_build_array(jsonb_build_object('id',cr.id||'-m','label','Abonné','price',(payload->>'price')::integer,'period','mois','perks',jsonb_build_array('Tous les contenus premium')))) where id=cr.id;
  elsif action='save_content' then
   cid:=coalesce(nullif(payload->>'id',''),gen_random_uuid()::text);
   if exists(select 1 from public.contents where id=cid and creator_id<>cr.id) then raise exception 'Accès refusé'; end if;
   if coalesce(length(trim(payload->>'title')),0) not between 3 and 160 or coalesce(payload->>'youtubeId','') !~ '^[A-Za-z0-9_-]{11}$' or coalesce(payload->>'category','') not in('Musique','Tech','Cuisine','Business','Humour','Sport') then raise exception 'Contenu invalide'; end if;
   item:=jsonb_build_object('id',cid,'creatorId',cr.id,'title',trim(payload->>'title'),'description',left(coalesce(payload->>'description',''),3000),'category',payload->>'category','premium',coalesce((payload->>'premium')::boolean,true),'duration','—','views',0,'status',case when cr.approved then 'publié' else 'brouillon' end);
   insert into public.contents(id,creator_id,data) values(cid,cr.id,item) on conflict(id) do update set data=excluded.data;
   insert into public.content_media(content_id,youtube_id) values(cid,payload->>'youtubeId') on conflict(content_id) do update set youtube_id=excluded.youtube_id;
  elsif action='toggle_publish' then
   if not cr.approved then raise exception 'Validation du créateur requise'; end if;
   update public.contents set data=jsonb_set(data,'{status}',to_jsonb(case when data->>'status'='publié' then 'brouillon' else 'publié' end)) where id=payload->>'id' and creator_id=cr.id;
   if not found then raise exception 'Contenu introuvable'; end if;
  elsif action='delete_content' then
   delete from public.contents where id=payload->>'id' and creator_id=cr.id;
   if not found then raise exception 'Contenu introuvable'; end if;
  else
   if not settings.demo_mode then raise exception 'Prestataire de reversement non configuré'; end if;
   perform pg_advisory_xact_lock(hashtext(uid::text));
   select coalesce(sum((data->>'net')::integer),0) into available from public.transactions where creator_id=cr.id and data->>'status'='confirmé';
   select available-coalesce(sum(w.amount),0) into available from public.withdrawals w where user_id=uid;
   amount:=(payload->>'amount')::integer;
   if amount is null or amount<5000 or amount>available then raise exception 'Solde insuffisant ou minimum 5000 FCFA'; end if;
   insert into public.withdrawals(user_id,amount) values(uid,amount);
  end if;
 elsif action='demo_payment' then
  if not settings.demo_mode then raise exception 'Paiement réel non configuré'; end if;
  perform pg_advisory_xact_lock(hashtext(uid::text));
  select * into oldtx from public.transactions where user_id=uid and request_id=(payload->>'requestId')::uuid;
  if found then return oldtx.data || jsonb_build_object('id',oldtx.id); end if;
  select * into cr from public.creators where id=payload->>'creatorId' and approved;
  if cr.id is null then raise exception 'Créateur indisponible'; end if;
  select value into offer from jsonb_array_elements(cr.data->'offers') where value->>'id'=payload->>'offerId';
  if offer is null then raise exception 'Offre invalide'; end if;
  if coalesce(payload->>'phone','') !~ '^6[0-9]{8}$' or coalesce(payload->>'operator','') not in('MTN','Orange') then raise exception 'Numéro ou opérateur invalide'; end if;
  price:=(offer->>'price')::integer; comm:=round(price*settings.commission); fees:=round(price*settings.fee_rate); ok:=right(payload->>'phone',1)<>'0'; txid:=gen_random_uuid();
  result:=jsonb_build_object('id',txid,'creatorId',cr.id,'offerId',offer->>'id','amount',price,'operator',payload->>'operator','phone',payload->>'phone','status',case when ok then 'confirmé' else 'échoué' end,'date',now(),'net',case when ok then price-comm-fees else 0 end,'commission',case when ok then comm else 0 end,'fees',case when ok then fees else 0 end,'demo',true);
  insert into public.transactions(id,user_id,creator_id,request_id,data) values(txid,uid,cr.id,(payload->>'requestId')::uuid,result);
  if ok then insert into public.subscriptions(user_id,creator_id,offer_id,until) values(uid,cr.id,offer->>'id',now()+case when offer->>'period'='an' then interval '365 days' else interval '30 days' end) on conflict(user_id,creator_id) do update set offer_id=excluded.offer_id,until=greatest(public.subscriptions.until,now())+case when offer->>'period'='an' then interval '365 days' else interval '30 days' end; end if;
  return result;
 elsif action in('commission','approve_creator','moderate_content','suspend_user','set_admin','complete_withdrawal') then
  if not admin then raise exception 'Administration réservée'; end if;
  if action='commission' then update public.platform_settings set commission=(payload->>'rate')::numeric where id;
  elsif action='approve_creator' then update public.creators set approved=(payload->>'approved')::boolean,data=jsonb_set(data,'{verified}',to_jsonb((payload->>'approved')::boolean)) where id=payload->>'id';
  elsif action='moderate_content' then update public.contents set data=jsonb_set(data,'{status}',to_jsonb('brouillon'::text)) where id=payload->>'id';
  elsif action='suspend_user' then
   if (payload->>'id')::uuid=uid then raise exception 'Impossible de suspendre votre propre compte'; end if;
   insert into public.account_status(user_id,suspended) values((payload->>'id')::uuid,(payload->>'suspended')::boolean) on conflict(user_id) do update set suspended=excluded.suspended;
   update public.creators set approved=false where owner_id=(payload->>'id')::uuid and (payload->>'suspended')::boolean;
  elsif action='set_admin' then
   if (payload->>'id')::uuid=uid then raise exception 'Impossible de changer votre propre rôle'; end if;
   if (payload->>'enabled')::boolean then insert into public.user_roles values((payload->>'id')::uuid,'admin') on conflict do nothing; else delete from public.user_roles where user_id=(payload->>'id')::uuid and role='admin'; end if;
  else
   if not settings.demo_mode then raise exception 'Reversement réel non configuré'; end if;
   update public.withdrawals set status='payé' where id=(payload->>'id')::uuid;
  end if;
 else raise exception 'Action inconnue'; end if;
 return jsonb_build_object('ok',true);
end $$;
revoke execute on function public.app_action(text,jsonb) from public,anon; grant execute on function public.app_action(text,jsonb) to authenticated;
