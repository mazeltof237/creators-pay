import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
export const Route=createFileRoute('/account')({head:()=>({meta:[{title:'Mon profil — Creators Pay'},{name:'description',content:'Gère ton profil Creators Pay.'},{property:'og:title',content:'Mon profil'},{property:'og:description',content:'Ton espace personnel Creators Pay.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Account});
function Account(){const {user,ready}=useAuth();const qc=useQueryClient();const navigate=useNavigate();
 const [loggingOut,setLoggingOut]=useState(false);
 const profile=useQuery({queryKey:['profile',user?.id],enabled:!!user,queryFn:async()=>{const {data,error}=await supabase.from('profiles').select('display_name,avatar_url').eq('id',user!.id).single();if(error)throw error;return data;}});
 async function logout(){setLoggingOut(true);await qc.cancelQueries();qc.clear();const {error}=await supabase.auth.signOut();if(!error)await navigate({to:'/auth',replace:true});else setLoggingOut(false);}
 if(!ready)return <p className="p-6">Chargement…</p>;
 if(!user)return <div className="p-6"><h1 className="font-display text-2xl font-bold">Ton espace personnel</h1><Link to="/auth" className="mt-5 block rounded-2xl bg-primary p-4 text-center text-primary-foreground">Se connecter</Link></div>;
 return <div className="px-5 pt-8"><h1 className="font-display text-3xl font-bold">Mon profil</h1><p className="mt-2 break-all text-sm text-muted-foreground">{user.email}</p>{profile.isPending?<p className="mt-5">Chargement du profil…</p>:profile.isError?<div className="mt-5"><p>Impossible de charger ton profil.</p><button onClick={()=>profile.refetch()} className="mt-3 text-primary">Réessayer</button></div>:<ProfileForm key={user.id} id={user.id} initial={profile.data}/>}
 <button disabled={loggingOut} onClick={logout} className="mt-8 h-12 w-full rounded-2xl border border-border text-sm">{loggingOut?'Déconnexion…':'Se déconnecter'}</button></div>;
}
function ProfileForm({id,initial}:{id:string;initial:{display_name:string;avatar_url:string}}){const [name,setName]=useState(initial.display_name);const [avatar,setAvatar]=useState(initial.avatar_url);const qc=useQueryClient();
 const save=useMutation({mutationFn:async()=>{const {error}=await supabase.from('profiles').update({display_name:name.trim(),avatar_url:avatar.trim()}).eq('id',id);if(error)throw error;},onSuccess:()=>qc.invalidateQueries({queryKey:['profile',id]})});
 const field='mt-2 w-full rounded-2xl border border-input bg-card p-3 outline-hidden focus:ring-2 focus:ring-ring';
 return <form className="mt-6 space-y-5" onSubmit={e=>{e.preventDefault();save.mutate();}}><div className="grid size-20 place-items-center overflow-hidden rounded-3xl bg-primary/15 text-3xl text-primary">{initial.avatar_url?<img src={initial.avatar_url} alt="Ma photo" referrerPolicy="no-referrer" className="size-full object-cover"/>:name.slice(0,1).toUpperCase()||'C'}</div><label className="block text-sm">Nom affiché<input required maxLength={80} className={field} value={name} onChange={e=>setName(e.target.value)}/></label><label className="block text-sm">Lien de ta photo (facultatif)<input type="url" pattern="https://.*" className={field} value={avatar} onChange={e=>setAvatar(e.target.value)} placeholder="https://…"/></label><button disabled={save.isPending} className="h-14 w-full rounded-2xl bg-primary font-semibold text-primary-foreground">{save.isPending?'Enregistrement…':'Enregistrer mon profil'}</button>{save.isSuccess&&<p role="status" className="text-sm text-success">Profil enregistré.</p>}{save.isError&&<p role="alert" className="text-sm text-destructive">Enregistrement impossible. Réessaie.</p>}</form>;
}
