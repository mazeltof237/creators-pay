import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './auth';
import { type Content, type Creator } from './data';
import { toast } from 'sonner';
import type { Json } from '@/integrations/supabase/types';
export type Tx = { id:string; userId?:string; creatorId:string; offerId:string; amount:number; operator:'MTN'|'Orange'; phone:string; status:'confirmé'|'échoué'|'annulé'; date:string; net:number; commission:number; fees:number; demo:boolean };
export type Sub = { creatorId:string; offerId:string; until:string };
export type Withdrawal = { id:string; userId:string; amount:number; date:string; status:'en cours'|'payé' };
type Account = { id:string; name:string; suspended:boolean; roles:string[] };
type State = { creators:Creator[]; contents:Content[]; subs:Sub[]; txs:Tx[]; withdrawals:Withdrawal[]; users:Account[]; myCreatorId:string; isAdmin:boolean; commission:number; feeRate:number; demoMode:boolean; suspended:boolean };
const empty:State={creators:[],contents:[],subs:[],txs:[],withdrawals:[],users:[],myCreatorId:'',isAdmin:false,commission:.15,feeRate:.02,demoMode:true,suspended:false};
type PaymentInput = { creatorId:string; offerId:string; operator:'MTN'|'Orange'; phone:string; requestId:string };
type Ctx = State & {loading:boolean; error:boolean; reload:()=>void; userId:string; balance:number; creatorById:(id:string)=>Creator|undefined; isSubscribed:(id:string)=>boolean; canWatch:(c:Content)=>boolean; action:(name:string,payload:Record<string,Json>)=>Promise<Json>; recordPayment:(p:PaymentInput)=>Promise<Tx>; addContent:(c:Omit<Content,'id'|'views'|'creatorId'> & {id?:string})=>Promise<void>; togglePublish:(id:string)=>Promise<void>; requestWithdrawal:(amount:number)=>Promise<void>; setCommission:(rate:number)=>Promise<void> };
const StoreCtx=createContext<Ctx|null>(null);
export function StoreProvider({children}:{children:ReactNode}) {
 const {user,ready}=useAuth(); const qc=useQueryClient(); const key=['platform',user?.id??'visitor'];
 const query=useQuery({queryKey:key,enabled:ready,staleTime:30_000,retry:1,queryFn:async()=>{const {data,error}=await supabase.rpc('app_snapshot');if(error)throw error;if(!data||typeof data!=='object')throw new Error('Réponse invalide');return {...empty,...data as unknown as Partial<State>};}});
 const s=query.data??empty;
 const action=async(name:string,payload:Record<string,Json>)=>{const {data,error}=await supabase.rpc('app_action',{action:name,payload});if(error){toast.error(error.message);throw error;}await qc.invalidateQueries({queryKey:['platform']});return data;};
 const value=useMemo<Ctx>(()=>{
 const uid=user?.id??'';
 const isSubscribed=(id:string)=>!!uid&&s.subs.some(x=>x.creatorId===id&&new Date(x.until).getTime()>Date.now());
 const earned=s.txs.filter(t=>t.creatorId===s.myCreatorId&&t.status==='confirmé').reduce((a,t)=>a+t.net,0);
 return {...s,myCreatorId:s.myCreatorId??'',loading:!ready||query.isPending,error:query.isError,reload:()=>{void query.refetch();},userId:uid,balance:earned-s.withdrawals.filter(w=>w.userId===uid).reduce((a,w)=>a+w.amount,0),creatorById:(id)=>s.creators.find(c=>c.id===id),isSubscribed,canWatch:(c)=>!!c.youtubeId&&(c.status==='publié'||c.creatorId===s.myCreatorId||s.isAdmin)&&(!c.premium||isSubscribed(c.creatorId)||c.creatorId===s.myCreatorId||s.isAdmin),action,
 recordPayment:async(p)=>await action('demo_payment',p) as unknown as Tx,
 addContent:async(c)=>{await action('save_content',{...c});},togglePublish:async(id)=>{await action('toggle_publish',{id});},requestWithdrawal:async(amount)=>{await action('withdraw',{amount});},setCommission:async(rate)=>{await action('commission',{rate});}};
 },[s,ready,user?.id,query.isPending,query.isError]);
 return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
export function useStore(){const ctx=useContext(StoreCtx);if(!ctx)throw new Error('StoreProvider requis');return ctx;}
