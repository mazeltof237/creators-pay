create or replace function public.app_snapshot() returns jsonb language plpgsql stable security definer set search_path=public as $$
declare uid uuid:=auth.uid(); admin boolean:=false; result jsonb;
begin
 if uid is not null then admin:=public.has_role(uid,'admin'); end if;
 if exists(select 1 from public.account_status where user_id=uid and suspended) then return jsonb_build_object('suspended',true); end if;
 select jsonb_build_object(
 'creators',coalesce((select jsonb_agg(data || jsonb_build_object('approved',approved,'ownerId',owner_id)) from (select * from public.creators where approved or owner_id=uid or admin order by id limit 200) c),'[]'::jsonb),
 'contents',coalesce((select jsonb_agg(c.data || jsonb_build_object('youtubeId',case when (c.data->>'premium')::boolean=false or cr.owner_id=uid or admin or exists(select 1 from public.subscriptions s where s.user_id=uid and s.creator_id=c.creator_id and s.until>now()) then m.youtube_id else '' end,'thumbnailId',cr.data->>'cover')) from (select c.* from public.contents c join public.creators cr on cr.id=c.creator_id where ((c.data->>'status'='publié' and cr.approved) or cr.owner_id=uid or admin) order by c.id limit 200) c join public.creators cr on cr.id=c.creator_id join public.content_media m on m.content_id=c.id),'[]'::jsonb),
 'subs',coalesce((select jsonb_agg(jsonb_build_object('creatorId',creator_id,'offerId',offer_id,'until',until)) from public.subscriptions where user_id=uid and until>now()),'[]'::jsonb),
 'txs',coalesce((select jsonb_agg((case when t.user_id=uid or admin then t.data else t.data - 'phone' end) || jsonb_build_object('id',t.id,'userId',t.user_id)) from (select t.* from public.transactions t where t.user_id=uid or admin or t.creator_id in(select id from public.creators where owner_id=uid) order by created_at desc limit 200) t),'[]'::jsonb),
 'withdrawals',coalesce((select jsonb_agg(jsonb_build_object('id',id,'userId',user_id,'amount',amount,'status',status,'date',created_at)) from (select * from public.withdrawals where user_id=uid or admin order by created_at desc limit 200) w),'[]'::jsonb),
 'users',case when admin then coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name,'suspended',coalesce(s.suspended,false),'roles',(select coalesce(jsonb_agg(role),'[]'::jsonb) from public.user_roles where user_id=p.id))) from (select * from public.profiles order by created_at desc limit 200) p left join public.account_status s on s.user_id=p.id),'[]'::jsonb) else '[]'::jsonb end,
 'myCreatorId',(select id from public.creators where owner_id=uid),
 'isAdmin',admin,'commission',commission,'feeRate',fee_rate,'demoMode',demo_mode,'suspended',false)
 into result from public.platform_settings where id;
 return result;
end $$;
