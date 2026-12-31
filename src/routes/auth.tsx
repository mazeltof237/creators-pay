import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
export const Route=createFileRoute('/auth')({head:()=>({meta:[{title:'Connexion — Creators Pay'},{name:'description',content:'Crée ton compte et retrouve tes créateurs.'},{property:'og:title',content:'Connexion — Creators Pay'},{property:'og:description',content:'Rejoins tes créateurs favoris.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:Auth});
function Auth(){
 const {user,ready}=useAuth(); const navigate=useNavigate();
 const [mode,setMode]=useState<'login'|'signup'|'forgot'>('login'); const [name,setName]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');
 const field='mt-2 w-full rounded-2xl border border-input bg-card px-4 py-3 outline-hidden focus:ring-2 focus:ring-ring';
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage('');try{
 if(mode==='forgot'){const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+'/reset-password'});if(error)throw error;setMessage('Si ce compte existe, un lien de récupération a été envoyé.');}
 else if(mode==='signup'){const {data,error}=await supabase.auth.signUp({email,password,options:{data:{display_name:name.trim()},emailRedirectTo:window.location.origin}});if(error)throw error;if(data.session)await navigate({to:'/account'});else setMessage('Vérifie ta boîte e-mail pour confirmer ton compte.');}
 else {const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;await navigate({to:'/account'});}
 }catch{setMessage('Impossible de continuer. Vérifie tes informations ou réessaie.');}finally{setBusy(false);}}
 if(ready&&user)return <div className="p-6"><h1 className="font-display text-2xl font-bold">Tu es connecté·e</h1><Link to="/account" className="mt-5 block rounded-2xl bg-primary p-4 text-center text-primary-foreground">Voir mon compte</Link></div>;
 return <div className="px-5 pt-8"><Link to="/" className="text-sm text-muted-foreground">← Découvrir</Link><p className="mt-8 text-xs font-semibold uppercase tracking-widest text-primary">Ton espace Creators Pay</p><h1 className="mt-2 font-display text-3xl font-bold">{mode==='signup'?'Rejoins le mouvement.':mode==='forgot'?'Retrouve ton compte.':'Content de te revoir.'}</h1><p className="mt-3 text-sm text-muted-foreground">{mode==='signup'?'Un compte, tous tes créateurs favoris. Accès immédiat après inscription.':'Tes créateurs et tes contenus, au même endroit.'}</p>
 <form onSubmit={submit} className="mt-6 space-y-4">{mode==='signup'&&<label className="block text-sm">Nom affiché<input required maxLength={80} value={name} onChange={e=>setName(e.target.value)} autoComplete="name" className={field}/></label>}
 <label className="block text-sm">E-mail<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className={field}/></label>
 {mode!=='forgot'&&<label className="block text-sm">Mot de passe<input required type="password" minLength={8} autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} className={field}/></label>}
 {message&&<p role="status" className="rounded-xl bg-secondary p-3 text-sm">{message}</p>}
 <button disabled={busy||!ready} className="h-14 w-full rounded-2xl bg-primary font-semibold text-primary-foreground disabled:opacity-50">{busy?'Un instant…':mode==='signup'?'Créer mon compte':mode==='forgot'?'Envoyer le lien':'Se connecter'}</button></form>
 {mode==='login'&&<button onClick={()=>{setMode('forgot');setMessage('');}} className="mt-3 w-full text-sm text-muted-foreground">Mot de passe oublié ?</button>}
 <button onClick={()=>{setMode(mode==='signup'?'login':'signup');setMessage('');}} className="mt-6 w-full text-sm text-primary">{mode==='signup'?'Déjà un compte ? Se connecter':'Créer un compte'}</button></div>;
}
