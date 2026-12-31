import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView, ScrollView, View, Text, Pressable, TextInput, StyleSheet,
  Alert, Image, ImageBackground, Modal, ActivityIndicator, KeyboardAvoidingView,
  Platform, RefreshControl, Linking
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import * as ImagePicker from 'expo-image-picker';
import { AudioPlayer } from './src/components/AudioPlayer';
import { supabase, CREATORS, CATEGORIES, fcfa, compact, thumb } from './src/lib';

type Offer={id:string;label:string;price:number;period:'mois'|'an';perks:string[]};
type Creator={id:string;name:string;handle:string;avatar:string;cover:string;category:string;bio:string;subscribers:number;verified:boolean;offers:Offer[]};
type Content={id:string;creatorId:string;title:string;description:string;category:string;youtubeId:string;thumbnailId?:string;mediaType?:'photo'|'video';mediaUrl?:string;premium:boolean;duration:string;views:number;status:string};
type Tx={id:string;userId?:string;creatorId:string;offerId:string;amount:number;operator:'MTN'|'Orange';phone:string;status:string;date:string;net:number;commission?:number;fees?:number};
type Sub={creatorId:string;offerId:string;until:string};
type Withdrawal={id:string;userId:string;amount:number;status:string;date:string};
type AdminUser={id:string;name:string;suspended:boolean;roles:string[]};
type Snapshot={creators:Creator[];contents:Content[];subs:Sub[];txs:Tx[];withdrawals:Withdrawal[];users:AdminUser[];myCreatorId:string;isAdmin:boolean;demoMode:boolean;commission:number;feeRate:number};

const C={bg:'#171522',fg:'#F7F5FA',card:'#211E2C',card2:'#292536',muted:'#A49DAF',border:'#393444',lime:'#C9F36A',limeInk:'#202516',purple:'#A66AE8',green:'#7FE0A8',warning:'#F2C66D',red:'#F17D87'};
const fallbackContent:Content[]=[
 {id:'demo-1',creatorId:'amina',title:'Comment créer un beat afro en 15 minutes',description:'Une session studio exclusive.',category:'Musique',youtubeId:'9bZkp7q19f0',premium:true,duration:'15:24',views:12400,status:'publié'},
 {id:'demo-2',creatorId:'kevin',title:'Créer sa première application mobile',description:'Les bases de React Native.',category:'Tech',youtubeId:'kJQP7kiw5Fk',premium:false,duration:'22:10',views:8300,status:'publié'},
 {id:'demo-3',creatorId:'mama',title:'Le vrai ndolé camerounais',description:'La recette étape par étape.',category:'Cuisine',youtubeId:'OPf0YbXqDm0',premium:true,duration:'18:42',views:21600,status:'publié'}
];
const money=(n:number)=>fcfa(n);
const initials=(name:string)=>name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();

export default function App(){
 const [tab,setTab]=useState('Découvrir');
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('Tout');
 const [snapshot,setSnapshot]=useState<Snapshot>({creators:CREATORS,contents:fallbackContent,subs:[],txs:[],withdrawals:[],users:[],myCreatorId:'',isAdmin:false,demoMode:true,commission:.15,feeRate:.02});
 const [session,setSession]=useState<any>(null);
 const [loading,setLoading]=useState(true);
 const [refreshing,setRefreshing]=useState(false);
 const [selected,setSelected]=useState<Creator|null>(null);
 const [selectedVideo,setSelectedVideo]=useState<Content|null>(null);
 const [selectedPhoto,setSelectedPhoto]=useState<Content|null>(null);
 const [imageBusy,setImageBusy]=useState(false);
 const [photoTitle,setPhotoTitle]=useState('');
 const [photoUri,setPhotoUri]=useState('');
 const [photoMime,setPhotoMime]=useState('image/jpeg');
 const [adminRate,setAdminRate]=useState('');
 const [pendingVideo,setPendingVideo]=useState<Content|null>(null);
 const [payCreator,setPayCreator]=useState<Creator|null>(null);
 const [offer,setOffer]=useState<Offer|null>(null);
 const [operator,setOperator]=useState<'MTN'|'Orange'>('MTN');
 const [phone,setPhone]=useState('');
 const [payBusy,setPayBusy]=useState(false);
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [profileName,setProfileName]=useState('');
 const [profileAvatar,setProfileAvatar]=useState('');
 const [authMode,setAuthMode]=useState<'login'|'register'>('login');
 const [studioTab,setStudioTab]=useState('revenus');
 const [draftTitle,setDraftTitle]=useState('');
 const [draftUrl,setDraftUrl]=useState('');
 const [draftCategory,setDraftCategory]=useState('Musique');
 const [draftPremium,setDraftPremium]=useState(true);
 const [withdrawAmount,setWithdrawAmount]=useState('');
 const [creatorName,setCreatorName]=useState('');
 const [creatorBio,setCreatorBio]=useState('');
 const [creatorPrice,setCreatorPrice]=useState('2500');
 const [busy,setBusy]=useState(false);

 const load=async()=>{
   if(!supabase){setLoading(false);return;}
   try{
     const {data,error}=await supabase.rpc('app_snapshot');
     if(error) throw error;
     if(data && typeof data==='object'){
       const d=data as any;
       setSnapshot(prev=>({...prev,...d,creators:Array.isArray(d.creators)?d.creators:prev.creators,contents:Array.isArray(d.contents)?d.contents:prev.contents,subs:Array.isArray(d.subs)?d.subs:[],txs:Array.isArray(d.txs)?d.txs:[]}));
     }
   }catch(e:any){ console.warn('Snapshot Creators Pay:',e?.message??e); }
   finally{setLoading(false);setRefreshing(false);}
 };
 useEffect(()=>{
   if(!supabase){setLoading(false);return;}
   supabase.auth.getSession().then(({data})=>{setSession(data.session);setProfileName(data.session?.user?.user_metadata?.display_name??'');setProfileAvatar(data.session?.user?.user_metadata?.avatar_url??'');load();});
   const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,s)=>{setSession(s);setProfileName(s?.user?.user_metadata?.display_name??'');setProfileAvatar(s?.user?.user_metadata?.avatar_url??'');load();});
   return()=>subscription.unsubscribe();
 },[]);
 const refresh=()=>{setRefreshing(true);load();};
 const creators=snapshot.creators.length?snapshot.creators:CREATORS;
 const published=snapshot.contents.filter(c=>c.status==='publié');
 const visible=published.filter(c=>(category==='Tout'||c.category===category)&&(!query||`${c.title} ${creators.find(x=>x.id===c.creatorId)?.name??''}`.toLowerCase().includes(query.toLowerCase())));
 const me=creators.find(c=>c.id===snapshot.myCreatorId);
 const myTx=snapshot.txs.filter(t=>t.userId===session?.user?.id);
 const creatorTx=snapshot.txs.filter(t=>t.creatorId===snapshot.myCreatorId&&t.status==='confirmé');
 const gross=creatorTx.reduce((a,t)=>a+t.amount,0);
 const net=creatorTx.reduce((a,t)=>a+(t.net??(t.amount-Math.round(t.amount*snapshot.commission)-Math.round(t.amount*snapshot.feeRate))),0);
 const balance=net-snapshot.withdrawals.filter(w=>w.userId===session?.user?.id).reduce((a,w)=>a+w.amount,0);
 const activeSubs=snapshot.subs.filter(s=>new Date(s.until).getTime()>Date.now());
 const callAction=async(action:string,payload:any)=>{
   if(!supabase)throw new Error('Supabase non configuré');
   const {data,error}=await supabase.rpc('app_action',{action,payload});
   if(error)throw error;
   await load();
   return data;
 };
 const login=async()=>{
   if(!supabase){Alert.alert('Configuration requise','Ajoute les variables Supabase dans mobile/.env.');return;}
   setBusy(true);const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});setBusy(false);
   if(error)Alert.alert('Connexion impossible',error.message);else setTab('Découvrir');
 };
 const register=async()=>{
   if(!supabase){Alert.alert('Configuration requise','Ajoute les variables Supabase dans mobile/.env.');return;}
   setBusy(true);const {error}=await supabase.auth.signUp({email:email.trim(),password});setBusy(false);
   if(error)Alert.alert('Inscription impossible',error.message);else Alert.alert('Inscription','Vérifie ton adresse e-mail si la confirmation est activée.');
 };
 const openPay=(c:Creator,initialOfferId?:string)=>{
   if(!session){Alert.alert('Connexion requise','Connecte-toi pour souscrire à une formule.',[{text:'Plus tard'},{text:'Mon profil',onPress:()=>setTab('Profil')}]);return;}
   setPayCreator(c);setOffer(c.offers.find(o=>o.id===initialOfferId)??c.offers[0]??null);setPhone('');
 };
 const pay=async()=>{
   if(!payCreator||!offer)return;
   const digits=phone.replace(/\D/g,'');
   if(!/^6\d{8}$/.test(digits)){Alert.alert('Numéro invalide','Saisis un numéro camerounais à 9 chiffres.');return;}
   setPayBusy(true);
   try{
     const result:any=await callAction('demo_payment',{creatorId:payCreator.id,offerId:offer.id,operator,phone:digits,requestId:'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,(c)=>{const r=Math.random()*16|0;return(c==='x'?r:(r&0x3|0x8)).toString(16);})});
     setPayCreator(null);
     if(result?.status==='confirmé'){
       if(pendingVideo){setSelectedVideo(pendingVideo);setPendingVideo(null);}
       Alert.alert('Abonnement activé','Ton accès aux contenus de ce créateur est maintenant ouvert.');
     }else{
       Alert.alert('Paiement non confirmé','Le paiement n’a pas été confirmé. La vidéo reste verrouillée.');
     }
   }catch(e:any){Alert.alert('Opération impossible',e?.message??'Réessaie plus tard.');}
   finally{setPayBusy(false);}
 };
 const addContent=async()=>{
   const match=draftUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
   if(!draftTitle.trim()||!match){Alert.alert('Informations manquantes','Ajoute un titre et un lien YouTube valide.');return;}
   try{await callAction('save_content',{title:draftTitle.trim(),youtubeId:match[1],category:draftCategory,premium:draftPremium,description:'',duration:'',status:'brouillon'});setDraftTitle('');setDraftUrl('');Alert.alert('Enregistré','Le contenu a été ajouté à tes brouillons.');}
   catch(e:any){Alert.alert('Enregistrement impossible',e?.message??'');}
 };
 const publish=async(id:string)=>{try{await callAction('toggle_publish',{id});}catch(e:any){Alert.alert('Action impossible',e?.message??'');}};
 const withdraw=async()=>{const amount=Number(withdrawAmount);if(!Number.isFinite(amount)||amount<5000||amount>balance){Alert.alert('Montant invalide',`Le retrait minimum est de 5 000 FCFA et ton solde disponible est de ${money(balance)}.`);return;}try{await callAction('withdraw',{amount});setWithdrawAmount('');Alert.alert('Demande enregistrée','Ta demande de retrait de démonstration a été transmise.');}catch(e:any){Alert.alert('Retrait impossible',e?.message??'');}};
 const chooseImage=async()=>{
   const permission=await ImagePicker.requestMediaLibraryPermissionsAsync();
   if(!permission.granted){Alert.alert('Autorisation nécessaire','Autorise l’accès à la galerie pour choisir une photo.');return null;}
   const result=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:.82});
   if(result.canceled||!result.assets?.[0])return null;
   return result.assets[0];
 };
 const uploadImage=async(uri:string,mimeType?:string)=>{
   if(!supabase||!session)throw new Error('Connecte-toi pour envoyer une image.');
   const response=await fetch(uri);const body=await response.arrayBuffer();
   const ext=(mimeType?.split('/')[1]||uri.split('.').pop()?.split('?')[0]||'jpg').replace('jpeg','jpg');
   const path=`${session.user.id}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
   const {error}=await supabase.storage.from('creator-media').upload(path,body,{contentType:mimeType||'image/jpeg',upsert:false});
   if(error)throw error;
   return supabase.storage.from('creator-media').getPublicUrl(path).data.publicUrl;
 };
 const pickProfilePhoto=async()=>{
   try{const asset=await chooseImage();if(!asset)return;setImageBusy(true);const url=await uploadImage(asset.uri,asset.mimeType);setProfileAvatar(url);Alert.alert('Photo sélectionnée','Enregistre ton profil pour appliquer cette photo.');}
   catch(e:any){Alert.alert('Import impossible',e?.message??'');}finally{setImageBusy(false);}
 };
 const pickCreatorPhoto=async()=>{
   try{const asset=await chooseImage();if(asset){setPhotoUri(asset.uri);setPhotoMime(asset.mimeType||'image/jpeg');}}
   catch(e:any){Alert.alert('Galerie inaccessible',e?.message??'');}
 };
 const publishPhoto=async()=>{
   if(!photoUri||photoTitle.trim().length<3){Alert.alert('Informations manquantes','Choisis une photo et saisis un titre de 3 caractères minimum.');return;}
   setImageBusy(true);
   try{const url=await uploadImage(photoUri,photoMime);const {error}=await supabase!.rpc('app_save_photo',{title:photoTitle.trim(),category:draftCategory,media_url:url,description:''});if(error)throw error;setPhotoUri('');setPhotoTitle('');setPhotoMime('image/jpeg');await load();Alert.alert('Photo ajoutée','Ta photo a été enregistrée dans tes contenus.');}
   catch(e:any){Alert.alert('Publication impossible',e?.message??'Vérifie que la migration database/04-mobile-fixes.sql a été exécutée.');}
   finally{setImageBusy(false);}
 };
 const adminAction=async(action:string,payload:any)=>{try{await callAction(action,payload);}catch(e:any){Alert.alert('Action impossible',e?.message??'Réessaie.');}};
 const saveProfile=async()=>{if(!supabase||!session)return;try{const {error}=await supabase.from('profiles').update({display_name:profileName.trim(),avatar_url:profileAvatar.trim()}).eq('id',session.user.id);if(error)throw error;await supabase.auth.updateUser({data:{display_name:profileName.trim(),avatar_url:profileAvatar.trim()}});Alert.alert('Profil enregistré','Tes informations personnelles ont été mises à jour.');}catch(e:any){Alert.alert('Enregistrement impossible',e?.message??'');}};
 const createCreator=async()=>{if(creatorName.trim().length<3){Alert.alert('Nom invalide','Le nom doit contenir au moins 3 caractères.');return;}setBusy(true);try{await callAction('become_creator',{name:creatorName.trim(),bio:creatorBio});Alert.alert('Profil créé','Ton profil créateur a été soumis à validation.');}catch(e:any){Alert.alert('Création impossible',e?.message??'Vérifie que database/04-mobile-fixes.sql a été exécuté dans Supabase.');}finally{setBusy(false);}};
 const updateCreator=async()=>{const price=Number(creatorPrice);if(!me||!Number.isInteger(price)||price<100||price>100000){Alert.alert('Tarif invalide','Le prix mensuel doit être compris entre 100 et 100 000 FCFA.');return;}try{await callAction('update_creator',{name:creatorName.trim()||me.name,bio:creatorBio||me.bio,price});Alert.alert('Profil enregistré','Ton profil créateur a été mis à jour.');}catch(e:any){Alert.alert('Modification impossible',e?.message??'');}};
 const creatorContents=(id:string)=>snapshot.contents.filter(c=>c.creatorId===id&&c.status==='publié');

 const Header=()=> <View style={st.topbar}>
   <View style={st.logoMark}><Image source={require('./assets/creators-pay-icon.png')} style={{width:31,height:31,borderRadius:9}}/></View>
   <Text style={st.brand}>Creators<Text style={{color:C.lime}}>Pay</Text></Text>
   <View style={{flex:1}}/>
   <Pressable onPress={()=>setTab('Profil')} style={st.topAction}><Text style={st.topActionText}>{session?'Mon profil':'Se connecter'}</Text></Pressable>
 </View>;
 const CreatorAvatar=({creator,size=54}:{creator:Creator;size?:number})=><Image source={{uri:creator.avatar}} style={{width:size,height:size,borderRadius:size/2,backgroundColor:C.card2,borderWidth:2,borderColor:C.lime}}/>;
 const canOpenContent=(item:Content)=>{
   if(item.mediaType==='photo'){setSelectedPhoto(item);return;}
   const unlocked=!item.premium||activeSubs.some(s=>s.creatorId===item.creatorId&&new Date(s.until).getTime()>Date.now())||item.creatorId===snapshot.myCreatorId||snapshot.isAdmin;
   if(!unlocked){
     const creator=creators.find(c=>c.id===item.creatorId);
     if(!session){Alert.alert('Connexion requise','Connecte-toi pour accéder aux contenus premium.',[{text:'Plus tard'},{text:'Se connecter',onPress:()=>setTab('Profil')}]);return;}
     setPendingVideo(item);
     if(creator)setSelected(creator);
     else Alert.alert('Créateur introuvable','Réessaie après actualisation.');
     return;
   }
   if(item.youtubeId)setSelectedVideo(item);
   else Alert.alert(item.title,item.description||'Aucune vidéo disponible pour ce contenu.');
 };
 const ContentTile=({item}:{item:Content})=>{
   const creator=creators.find(c=>c.id===item.creatorId);
   const unlocked=!item.premium||activeSubs.some(s=>s.creatorId===item.creatorId&&new Date(s.until).getTime()>Date.now())||item.creatorId===snapshot.myCreatorId||snapshot.isAdmin;
   return <Pressable onPress={()=>item.mediaType==='photo'?setSelectedPhoto(item):canOpenContent(item)} style={st.contentTile}>
     <Image source={{uri:item.mediaType==='photo'&&item.mediaUrl?item.mediaUrl:thumb(item.youtubeId||item.thumbnailId||'jNQXAC9IVRw')}} style={st.contentThumb}/>
     <View style={st.contentTag}><Text style={st.contentTagText}>{item.mediaType==='photo'?'PHOTO':item.premium?(unlocked?'✓  DÉBLOQUÉ':'✦  PREMIUM'):'GRATUIT'}</Text></View>
     <Text style={st.contentTitle} numberOfLines={2}>{item.title}</Text>
     <Text style={st.contentMeta}>{creator?.name??'Créateur'} · {compact(item.views||0)} vues</Text>
   </Pressable>;
 };

 return <SafeAreaView style={st.safe}>
  <StatusBar style="light"/>
  <Header/>
  <ScrollView style={{flex:1}} contentContainerStyle={st.page} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.lime}/>}>
   {tab==='Découvrir'&&<>
    <Text style={st.eyebrow}>CRÉATION AFRICAINE · CREATORS PAY</Text>
    <Text style={st.heroTitle}>Soutiens tes créateurs. <Text style={{color:C.lime}}>En un tap.</Text></Text>
    <Text style={st.sub}>Abonne-toi avec MTN MoMo ou Orange Money et débloque leurs contenus exclusifs.</Text>
    <View style={st.searchBox}><Text style={{color:C.muted,fontSize:17}}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Créateurs, vidéos…" placeholderTextColor={C.muted} style={st.searchInput}/></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,marginTop:14,paddingBottom:2}}>
      {CATEGORIES.map(cat=><Pressable key={cat} onPress={()=>setCategory(cat)} style={[st.categoryPill,category===cat&&st.categoryActive]}><Text style={[st.categoryText,category===cat&&st.categoryTextActive]}>{cat}</Text></Pressable>)}
    </ScrollView>
    {!query&&category==='Tout'&&creators[0]&&<Pressable onPress={()=>setSelected(creators[0])} style={st.feature}>
      <ImageBackground source={{uri:thumb(creators[0].cover)}} imageStyle={{borderRadius:23}} style={st.featureImage}>
       <View style={st.featureShade}/>
       <View style={st.featureInfo}><Text style={st.featureBadge}>✦  CRÉATRICE DE LA SEMAINE</Text><Text style={st.featureName}>{creators[0].name}</Text><Text style={st.featureBio} numberOfLines={2}>{creators[0].bio}</Text><Text style={st.featureButton}>S'abonner dès {money(creators[0].offers?.[0]?.price??0)}</Text></View>
      </ImageBackground>
    </Pressable>}
    {!query&&category==='Tout'&&<View style={st.section}>
      <Text style={st.sectionTitle}>Créateurs populaires</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:17,paddingVertical:12}}>
       {creators.map(c=><Pressable key={c.id} onPress={()=>setSelected(c)} style={{width:78,alignItems:'center'}}><CreatorAvatar creator={c} size={68}/><Text style={st.popularName} numberOfLines={1}>{c.name.split(' ')[0]}{c.verified?' ✓':''}</Text><Text style={st.popularMeta}>{compact(c.subscribers)}</Text></Pressable>)}
      </ScrollView>
    </View>}
    <View style={st.section}><Text style={st.sectionTitle}>{query||category!=='Tout'?`${visible.length} résultat${visible.length>1?'s':''}`:'Pour toi'}</Text>
     {loading?<ActivityIndicator color={C.lime} style={{margin:24}}/>:visible.length?<View style={{gap:19,marginTop:14}}>{visible.map(c=><ContentTile key={c.id} item={c}/>)}</View>:<Text style={st.emptyText}>Aucun contenu ne correspond. Essaie une autre catégorie.</Text>}
    </View>
   </>}
   {tab==='Musique'&&<>
    <View style={st.pageHeading}><Text style={st.eyebrow}>CREATORS PAY AUDIO</Text><Text style={st.pageTitle}>Espace musique</Text></View>
    <Text style={st.sub}>Écoute le morceau de démonstration ou ajoute une piste audio hébergée sur une URL publique.</Text>
    <AudioPlayer/>
    <Text style={[st.sectionTitle,{marginTop:26}]}>Ma playlist</Text>
    <View style={st.infoCard}><Text style={st.cardText}>Creators Pay — Démo instrumentale</Text><Text style={st.muted}>Creators Pay Studio · Composition originale incluse au projet</Text></View>
    <Text style={st.note}>Les fichiers audio doivent être accessibles publiquement. Utilise uniquement des morceaux dont tu possèdes les droits ou une licence de diffusion.</Text>
   </>}
   {tab==='Abonnements'&&<>
    <Text style={st.pageTitle}>Abonnements</Text>
    {!session?<View style={st.emptyCard}><Text style={st.emptyTitle}>Connecte-toi pour retrouver tes abonnements</Text><Text style={st.sub}>Tes abonnements actifs et tes reçus seront affichés ici.</Text><ActionButton title="Se connecter" onPress={()=>setTab('Profil')}/></View>:
     <><Text style={st.sectionTitle}>Mes créateurs</Text>{activeSubs.length===0?<View style={st.emptyCard}><Text style={st.emptyIcon}>⌁</Text><Text style={st.emptyTitle}>Aucun abonnement pour l'instant</Text><Text style={st.sub}>Abonne-toi à un créateur pour débloquer ses exclusivités.</Text><ActionButton title="Explorer" onPress={()=>setTab('Découvrir')}/></View>:activeSubs.map(s=>{const c=creators.find(x=>x.id===s.creatorId);const o=c?.offers.find(x=>x.id===s.offerId);return c?<Pressable key={s.creatorId} onPress={()=>setSelected(c)} style={st.subscriptionRow}><CreatorAvatar creator={c} size={48}/><View style={{flex:1}}><Text style={st.cardText}>{c.name}</Text><Text style={st.muted}>{o?.label} · jusqu'au {new Date(s.until).toLocaleDateString('fr-FR')}</Text></View><Text style={st.activeBadge}>Actif</Text></Pressable>:null;})}
     <Text style={[st.sectionTitle,{marginTop:28}]}>Historique</Text>
     {myTx.length===0?<Text style={st.muted}>Tes reçus apparaîtront ici.</Text>:myTx.map(t=><View key={t.id} style={st.txRow}><View style={{flex:1}}><Text style={st.cardText}>{creators.find(c=>c.id===t.creatorId)?.name}</Text><Text style={st.muted}>{t.id} · {t.operator} · {new Date(t.date).toLocaleDateString('fr-FR')}</Text></View><View style={{alignItems:'flex-end'}}><Text style={st.cardText}>{money(t.amount)}</Text><Text style={{color:t.status==='confirmé'?C.green:C.red,fontSize:11}}>{t.status}</Text></View></View>)}</>}
   </>}
   {tab==='Studio'&&<>
    <Text style={st.eyebrow}>ESPACE CRÉATEUR</Text><Text style={st.pageTitle}>Studio créateur</Text>
    {!session?<View style={st.emptyCard}><Text style={st.emptyTitle}>Connecte-toi pour accéder au Studio</Text><Text style={st.sub}>Publie tes vidéos et suis tes revenus depuis ton compte créateur.</Text><ActionButton title="Se connecter" onPress={()=>setTab('Profil')}/></View>:!me?<View style={st.infoCard}><Text style={st.sectionTitle}>Devenir créateur</Text><Text style={st.sub}>Crée ton profil. Un administrateur doit le valider avant sa publication.</Text><TextInput value={creatorName} onChangeText={setCreatorName} placeholder="Nom du créateur" placeholderTextColor={C.muted} style={st.field}/><TextInput value={creatorBio} onChangeText={setCreatorBio} placeholder="Ta biographie" placeholderTextColor={C.muted} multiline style={[st.field,{minHeight:90,textAlignVertical:'top'}]}/><ActionButton title={busy?'Création en cours…':'Créer mon profil créateur'} onPress={createCreator} disabled={busy}/></View>:
    <><View style={st.segment}>{['revenus','contenus','profil'].map(x=><Pressable key={x} onPress={()=>setStudioTab(x)} style={[st.segmentItem,studioTab===x&&st.segmentActive]}><Text style={[st.segmentText,studioTab===x&&st.segmentTextActive]}>{x==='revenus'?'Revenus':x==='contenus'?'Contenus':'Profil'}</Text></Pressable>)}</View>
    {studioTab==='revenus'&&<><View style={st.balanceCard}><Text style={st.muted}>SOLDE DISPONIBLE</Text><Text style={st.balance}>{money(balance)}</Text><Text style={st.muted}>Solde net · revenus confirmés moins retraits</Text><View style={{flexDirection:'row',gap:12,marginTop:15}}><View style={{flex:1}}><Text style={st.muted}>Brut</Text><Text style={st.cardText}>{money(gross)}</Text></View><View style={{flex:1}}><Text style={st.muted}>Net gagné</Text><Text style={st.cardText}>{money(net)}</Text></View></View></View><View style={st.infoCard}><Text style={st.cardText}>Demander un retrait</Text><TextInput value={withdrawAmount} onChangeText={setWithdrawAmount} keyboardType="numeric" placeholder="Montant en FCFA" placeholderTextColor={C.muted} style={st.field}/><ActionButton title="Envoyer la demande" onPress={withdraw}/></View></>}
    {studioTab==='contenus'&&<><View style={st.infoCard}><Text style={st.cardText}>Ajouter une vidéo YouTube</Text><TextInput value={draftTitle} onChangeText={setDraftTitle} placeholder="Titre du contenu" placeholderTextColor={C.muted} style={st.field}/><TextInput value={draftUrl} onChangeText={setDraftUrl} placeholder="https://youtube.com/watch?v=…" placeholderTextColor={C.muted} style={st.field}/><ScrollView horizontal showsHorizontalScrollIndicator={false}>{CATEGORIES.filter(x=>x!=='Tout').map(x=><Pressable key={x} onPress={()=>setDraftCategory(x)} style={[st.categoryPill,draftCategory===x&&st.categoryActive]}><Text style={st.categoryText}>{x}</Text></Pressable>)}</ScrollView><Pressable onPress={()=>setDraftPremium(!draftPremium)} style={{paddingVertical:12}}><Text style={st.cardText}>{draftPremium?'✦ Contenu Premium':'Contenu gratuit'} · toucher pour changer</Text></Pressable><ActionButton title="Enregistrer en brouillon" onPress={addContent}/></View>
      <View style={st.infoCard}><Text style={st.cardText}>Ajouter une photo</Text><Text style={st.muted}>Publie une image depuis ta galerie dans ton espace créateur.</Text><TextInput value={photoTitle} onChangeText={setPhotoTitle} placeholder="Titre de la photo" placeholderTextColor={C.muted} style={st.field}/><Pressable onPress={pickCreatorPhoto} style={st.photoPicker}>{photoUri?<Image source={{uri:photoUri}} style={st.photoPreview}/>:<Text style={st.cardText}>＋ Choisir une photo dans la galerie</Text>}</Pressable><ActionButton title={imageBusy?'Envoi…':'Publier la photo'} onPress={publishPhoto} disabled={imageBusy||!photoUri}/></View>
      {!me.approved&&<Text style={st.warning}>Ton profil attend la validation de l’administrateur. Tu peux préparer des brouillons.</Text>}{snapshot.contents.filter(c=>c.creatorId===snapshot.myCreatorId).map(c=><View key={c.id} style={st.subscriptionRow}><View style={{flex:1}}><Text style={st.cardText}>{c.title}</Text><Text style={st.muted}>{c.category} · {c.status}</Text></View><Pressable disabled={!me.approved} onPress={()=>publish(c.id)}><Text style={{color:me.approved?C.lime:C.muted,fontWeight:'800'}}>{c.status==='publié'?'Dépublier':'Publier'}</Text></Pressable></View>)}</>}
    {studioTab==='profil'&&<View style={st.infoCard}><Text style={st.cardText}>Profil et offre</Text><TextInput value={creatorName||me.name} onChangeText={setCreatorName} placeholder="Nom du créateur" placeholderTextColor={C.muted} style={st.field}/><TextInput value={creatorBio||me.bio} onChangeText={setCreatorBio} placeholder="Biographie" placeholderTextColor={C.muted} multiline style={[st.field,{minHeight:80,textAlignVertical:'top'}]}/><TextInput value={creatorPrice} onChangeText={setCreatorPrice} keyboardType="numeric" placeholder="Prix mensuel en FCFA" placeholderTextColor={C.muted} style={st.field}/><ActionButton title="Enregistrer le profil" onPress={updateCreator}/></View>}
    </>}
   </>}
   {tab==='Administration'&&snapshot.isAdmin&&<>
    <Text style={st.eyebrow}>ESPACE SÉCURISÉ</Text><Text style={st.pageTitle}>Administration</Text>
    <Text style={st.sub}>{snapshot.demoMode?'Mode démonstration : paiements et reversements simulés.':'Suivi des opérations de la plateforme.'}</Text>
    <View style={st.adminGrid}>{[{label:'Volume confirmé',value:money(snapshot.txs.filter(t=>t.status==='confirmé').reduce((a,t)=>a+t.amount,0))},{label:'Transactions',value:String(snapshot.txs.length)},{label:'Échecs',value:String(snapshot.txs.filter(t=>t.status==='échoué').length)},{label:'Commissions',value:money(snapshot.txs.filter(t=>t.status==='confirmé').reduce((a,t)=>a+(t.commission??0),0))}].map(x=><View key={x.label} style={st.adminStat}><Text style={st.muted}>{x.label}</Text><Text style={st.adminValue}>{x.value}</Text></View>)}</View>
    <View style={st.infoCard}><Text style={st.cardText}>Commission plateforme (%)</Text><TextInput value={adminRate||String(Math.round(snapshot.commission*100))} onChangeText={setAdminRate} keyboardType="numeric" style={st.field}/><ActionButton title="Enregistrer la commission" onPress={()=>adminAction('commission',{rate:Number(adminRate||Math.round(snapshot.commission*100))/100})}/></View>
    <Text style={[st.sectionTitle,{marginTop:25}]}>Créateurs · {snapshot.creators.length}</Text>
    {snapshot.creators.map(c=><View key={c.id} style={st.adminRow}><CreatorAvatar creator={c} size={42}/><View style={{flex:1}}><Text style={st.cardText}>{c.name}</Text><Text style={st.muted}>{c.approved?'Validé':'En attente'}</Text></View><Pressable onPress={()=>adminAction('approve_creator',{id:c.id,approved:!c.approved})}><Text style={{color:C.lime,fontWeight:'900',fontSize:11}}>{c.approved?'Retirer':'Valider'}</Text></Pressable></View>)}
    <Text style={[st.sectionTitle,{marginTop:25}]}>Utilisateurs · {snapshot.users.length}</Text>
    {snapshot.users.map(u=><View key={u.id} style={st.adminRow}><View style={{flex:1}}><Text style={st.cardText}>{u.name||'Utilisateur'}</Text><Text style={st.muted}>{u.suspended?'Suspendu':'Actif'} · {u.roles.join(', ')||'utilisateur'}</Text></View><View style={{alignItems:'flex-end',gap:8}}><Pressable onPress={()=>adminAction('suspend_user',{id:u.id,suspended:!u.suspended})}><Text style={{color:u.suspended?C.green:C.warning,fontWeight:'900',fontSize:11}}>{u.suspended?'Réactiver':'Suspendre'}</Text></Pressable>{u.id!==session?.user?.id&&<Pressable onPress={()=>Alert.alert('Droits administrateur','Confirmer la modification du rôle ?', [{text:'Annuler',style:'cancel'},{text:'Confirmer',onPress:()=>adminAction('set_admin',{id:u.id,enabled:!u.roles.includes('admin')})}])}><Text style={{color:C.lime,fontWeight:'900',fontSize:10}}>{u.roles.includes('admin')?'Retirer admin':'Nommer admin'}</Text></Pressable>}</View></View>)}
    <Text style={[st.sectionTitle,{marginTop:25}]}>Modération des contenus</Text>
    {snapshot.contents.map(c=><View key={c.id} style={st.adminRow}><View style={{flex:1}}><Text style={st.cardText}>{c.title}</Text><Text style={st.muted}>{c.status} · {c.mediaType==='photo'?'Photo':'Vidéo'}</Text></View>{c.status==='publié'&&<Pressable onPress={()=>adminAction('moderate_content',{id:c.id})}><Text style={{color:C.warning,fontWeight:'900',fontSize:11}}>Retirer</Text></Pressable>}</View>)}
    <Text style={[st.sectionTitle,{marginTop:25}]}>Transactions</Text>
    {snapshot.txs.length===0?<Text style={st.muted}>Aucune transaction.</Text>:snapshot.txs.map(t=><View key={t.id} style={st.txRow}><View style={{flex:1}}><Text style={st.cardText}>{creators.find(c=>c.id===t.creatorId)?.name||'Créateur'}</Text><Text style={st.muted}>{t.operator} · {t.status} · {new Date(t.date).toLocaleDateString('fr-FR')}</Text></View><Text style={st.cardText}>{money(t.amount)}</Text></View>)}
    <Text style={[st.sectionTitle,{marginTop:25}]}>Reversements</Text>
    {snapshot.withdrawals.map(w=><View key={w.id} style={st.adminRow}><View style={{flex:1}}><Text style={st.cardText}>{money(w.amount)}</Text><Text style={st.muted}>{w.status}</Text></View>{w.status==='en cours'&&<Pressable onPress={()=>adminAction('complete_withdrawal',{id:w.id})}><Text style={{color:C.lime,fontWeight:'900',fontSize:11}}>Clôturer</Text></Pressable>}</View>)}
   </>}
   {tab==='Profil'&&<>

    <Text style={st.eyebrow}>COMPTE CREATORS PAY</Text><Text style={st.pageTitle}>Mon profil</Text>
    {session?<View style={st.infoCard}><Text style={st.cardText}>{session.user.email}</Text><Text style={st.muted}>Compte connecté via Supabase.</Text><TextInput value={profileName} onChangeText={setProfileName} placeholder="Nom affiché" placeholderTextColor={C.muted} style={st.field}/><Pressable onPress={pickProfilePhoto} style={st.profilePhotoRow}>{profileAvatar?<Image source={{uri:profileAvatar}} style={st.profilePhoto}/>:<View style={st.profilePhotoPlaceholder}><Text style={{color:C.lime,fontSize:24}}>＋</Text></View>}<View style={{flex:1}}><Text style={st.cardText}>{imageBusy?'Import de la photo…':'Choisir ma photo'}</Text><Text style={st.muted}>Sélectionner une image dans la galerie</Text></View></Pressable><ActionButton title="Enregistrer mon profil" onPress={saveProfile}/><ActionButton title="Se déconnecter" onPress={async()=>{await supabase?.auth.signOut();setTab('Découvrir');}} secondary/></View>:
    <View style={st.infoCard}><Text style={st.sectionTitle}>{authMode==='login'?'Connexion':'Créer un compte'}</Text><Text style={st.sub}>Utilise le même compte que sur la version web Creators Pay.</Text><TextInput value={email} onChangeText={setEmail} placeholder="Adresse e-mail" placeholderTextColor={C.muted} autoCapitalize="none" keyboardType="email-address" style={st.field}/><TextInput value={password} onChangeText={setPassword} placeholder="Mot de passe" placeholderTextColor={C.muted} secureTextEntry style={st.field}/><ActionButton title={busy?'Patiente…':authMode==='login'?'Se connecter':'Créer mon compte'} onPress={authMode==='login'?login:register} disabled={busy}/><Pressable onPress={()=>setAuthMode(authMode==='login'?'register':'login')} style={{padding:14,alignItems:'center'}}><Text style={{color:C.lime,fontWeight:'700'}}>{authMode==='login'?'Créer un compte':'J’ai déjà un compte'}</Text></Pressable></View>}
    <Text style={st.note}>Soutiens les créateurs africains avec MTN MoMo ou Orange Money. Les paiements de cette version restent en mode démonstration tant qu’un prestataire réel n’est pas configuré.</Text>
   </>}
   <Text style={st.footer}>CREATORS PAY · SOUTIENS TES CRÉATEURS. EN UN TAP.</Text>
  </ScrollView>
  <View style={st.nav}>{[{name:'Découvrir',icon:'⌕'},{name:'Abonnements',icon:'♡'},{name:'Musique',icon:'♫'},{name:'Studio',icon:'▦'},...(snapshot.isAdmin?[{name:'Administration',icon:'⚙'}]:[]),{name:'Profil',icon:'●'}].map(t=><Pressable key={t.name} onPress={()=>setTab(t.name)} style={[st.navItem,tab===t.name&&st.navActive]}><Text style={[st.navIcon,tab===t.name&&{color:C.lime}]}>{t.icon}</Text><Text style={[st.navLabel,tab===t.name&&{color:C.fg,fontWeight:'800'}]}>{t.name}</Text></Pressable>)}</View>

  <Modal visible={!!selectedPhoto} animationType="fade" transparent onRequestClose={()=>setSelectedPhoto(null)}>
   <View style={st.photoModal}><Pressable onPress={()=>setSelectedPhoto(null)} style={st.photoClose}><Text style={{color:C.fg,fontSize:25}}>×</Text></Pressable>{selectedPhoto?.mediaUrl&&<Image source={{uri:selectedPhoto.mediaUrl}} resizeMode="contain" style={st.photoModalImage}/>}<Text style={st.photoModalTitle}>{selectedPhoto?.title}</Text><Text style={st.muted}>{selectedPhoto?.description}</Text></View>
  </Modal>
  <Modal visible={!!selectedVideo} animationType="slide" presentationStyle="fullScreen" onRequestClose={()=>setSelectedVideo(null)}>
   <SafeAreaView style={{flex:1,backgroundColor:'#08070D'}}>
    <View style={{height:58,paddingHorizontal:18,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:C.border}}>
     <Pressable onPress={()=>setSelectedVideo(null)} style={{paddingVertical:10,paddingRight:18}}><Text style={{color:C.fg,fontSize:25}}>‹</Text></Pressable>
     <Text numberOfLines={1} style={{flex:1,color:C.fg,fontSize:15,fontWeight:'800'}}>{selectedVideo?.title??'Lecture vidéo'}</Text>
    </View>
    {selectedVideo?.youtubeId ? <View style={{width:'100%',aspectRatio:16/9,backgroundColor:'#000'}}>
     <WebView
      source={{html:`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"></head><body style="margin:0;background:#000;width:100%;height:100%;overflow:hidden"><iframe title="YouTube player" width="100%" height="100%" src="https://www.youtube-nocookie.com/embed/${selectedVideo.youtubeId}?autoplay=1&playsinline=1&rel=0&origin=https%3A%2F%2Fwww.youtube.com" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></body></html>`,baseUrl:'https://www.youtube.com'}}
      style={{flex:1,backgroundColor:'#000'}} javaScriptEnabled domStorageEnabled allowsFullscreenVideo allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} setSupportMultipleWindows={false} originWhitelist={['https://*','about:blank']} onOpenWindow={()=>{}}
     />
    </View> : null}
    <Pressable onPress={()=>selectedVideo?.youtubeId&&Linking.openURL(`https://www.youtube.com/watch?v=${selectedVideo.youtubeId}`)} style={{padding:12,alignItems:'center',backgroundColor:C.card}}><Text style={{color:C.lime,fontWeight:'800'}}>Si la lecture échoue, ouvrir sur YouTube ↗</Text></Pressable>
    <ScrollView contentContainerStyle={{padding:20}}>
     <Text style={{color:C.fg,fontSize:21,fontWeight:'900'}}>{selectedVideo?.title}</Text>
     <Text style={{color:C.muted,fontSize:12,marginTop:8}}>{creators.find(c=>c.id===selectedVideo?.creatorId)?.name??'Créateur'} · {compact(selectedVideo?.views??0)} vues · {selectedVideo?.duration??''}</Text>
     <Text style={{color:C.muted,fontSize:14,lineHeight:22,marginTop:16}}>{selectedVideo?.description||'Profite de ce contenu sur Creators Pay.'}</Text>
    </ScrollView>
   </SafeAreaView>
  </Modal>
  <Modal visible={!!selected} animationType="slide" transparent onRequestClose={()=>setSelected(null)}>
   <View style={st.modalShade}><Pressable style={StyleSheet.absoluteFill} onPress={()=>setSelected(null)}/><View style={st.creatorModal}>
    {selected&&<ScrollView showsVerticalScrollIndicator={false}>
     <View style={st.modalHandle}/>
     <ImageBackground source={{uri:thumb(selected.cover)}} style={st.creatorCover}><View style={st.coverOverlay}/><Pressable onPress={()=>setSelected(null)} style={st.closeBtn}><Text style={{color:C.fg,fontSize:20}}>×</Text></Pressable></ImageBackground>
     <View style={{padding:20,marginTop:-28}}>
      <CreatorAvatar creator={selected} size={76}/>
      <Text style={st.creatorModalName}>{selected.name}{selected.verified?' ✓':''}</Text><Text style={st.muted}>{selected.handle} · {selected.category} · {compact(selected.subscribers)} abonnés</Text>
      <Text style={[st.sub,{marginTop:12}]}>{selected.bio}</Text>
      <Text style={[st.sectionTitle,{marginTop:22}]}>Choisis ta formule</Text>
      {selected.offers.map(o=><View key={o.id} style={st.offerCard}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text style={st.cardText}>{o.label}</Text><Text style={st.offerPrice}>{money(o.price)}<Text style={st.muted}> /{o.period}</Text></Text></View>{o.perks.map(p=><Text key={p} style={st.muted}>✓  {p}</Text>)}<ActionButton title="S'abonner" onPress={()=>{setSelected(null);openPay(selected,o.id);}}/></View>)}
      <Text style={[st.sectionTitle,{marginTop:22}]}>Contenus récents</Text>
      {creatorContents(selected.id).map(c=><Pressable key={c.id} onPress={()=>{setSelected(null);canOpenContent(c);}} style={st.subscriptionRow}><Image source={{uri:c.mediaType==='photo'&&c.mediaUrl?c.mediaUrl:thumb(c.youtubeId)}} style={{width:90,height:56,borderRadius:10}}/><View style={{flex:1}}><Text style={st.cardText}>{c.title}</Text><Text style={st.muted}>{c.premium?'Premium':'Gratuit'} · {c.duration}</Text></View><Text style={{color:C.lime,fontWeight:'900'}}>▶</Text></Pressable>)}
     </View>
    </ScrollView>}
   </View></View>
  </Modal>
  <Modal visible={!!payCreator} animationType="slide" transparent onRequestClose={()=>setPayCreator(null)}>
   <View style={st.modalShade}><Pressable style={StyleSheet.absoluteFill} onPress={()=>setPayCreator(null)}/><KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={st.payModal}><View style={st.modalHandle}/><View style={st.modalTop}><Text style={st.sectionTitle}>Paiement Mobile Money</Text><Pressable onPress={()=>setPayCreator(null)}><Text style={{color:C.muted,fontSize:24}}>×</Text></Pressable></View>
    <Text style={st.muted}>{payCreator?.name} · Choisis ta formule</Text>
    {payCreator?.offers.map(o=><Pressable key={o.id} onPress={()=>setOffer(o)} style={[st.offerSelect,offer?.id===o.id&&st.offerSelected]}><Text style={st.cardText}>{o.label}</Text><Text style={st.offerPrice}>{money(o.price)} /{o.period}</Text></Pressable>)}
    <Text style={[st.cardText,{marginTop:15}]}>Opérateur</Text><View style={{flexDirection:'row',gap:10,marginTop:8}}>{(['MTN','Orange'] as const).map(o=><Pressable key={o} onPress={()=>setOperator(o)} style={[st.operator,operator===o&&st.operatorActive]}><Text style={st.cardText}>{o==='MTN'?'MTN MoMo':'Orange Money'}</Text></Pressable>)}</View>
    <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+237 6XX XX XX XX" placeholderTextColor={C.muted} style={st.field}/>
    <Text style={st.warning}>Mode démonstration : aucun débit réel et aucun code secret à saisir.</Text>
    <ActionButton title={payBusy?'Vérification…':`Continuer · ${money(offer?.price??0)}`} onPress={pay} disabled={payBusy}/>
   </KeyboardAvoidingView></View>
  </Modal>
 </SafeAreaView>;
}

function ActionButton({title,onPress,secondary=false,disabled=false}:{title:string;onPress:()=>void;secondary?:boolean;disabled?:boolean}){
 return <Pressable disabled={disabled} onPress={onPress} style={[st.actionButton,secondary&&st.actionSecondary,disabled&&{opacity:.55}]}><Text style={[st.actionText,secondary&&{color:C.fg}]}>{title}</Text></Pressable>;
}

const st=StyleSheet.create({
 safe:{flex:1,backgroundColor:C.bg},topbar:{height:62,paddingHorizontal:19,flexDirection:'row',alignItems:'center',gap:9,borderBottomWidth:1,borderBottomColor:C.border,backgroundColor:C.bg},
 logoMark:{width:35,height:35,borderRadius:11,overflow:'hidden'},brand:{fontSize:20,fontWeight:'900',letterSpacing:-.6,color:C.fg},
 topAction:{backgroundColor:C.card2,paddingHorizontal:13,paddingVertical:9,borderRadius:12},topActionText:{color:C.fg,fontSize:11,fontWeight:'800'},
 page:{paddingHorizontal:20,paddingTop:22,paddingBottom:34},eyebrow:{fontSize:9,color:C.lime,letterSpacing:1.8,fontWeight:'900',marginTop:5},
 heroTitle:{fontSize:35,lineHeight:39,fontWeight:'900',letterSpacing:-1.3,color:C.fg,marginTop:11},sub:{fontSize:13,lineHeight:20,color:C.muted,marginTop:8},
 searchBox:{height:48,marginTop:20,flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:14,borderRadius:15,borderWidth:1,borderColor:C.border,backgroundColor:C.card},searchInput:{flex:1,color:C.fg,fontSize:13},
 categoryPill:{paddingHorizontal:15,paddingVertical:9,borderRadius:30,backgroundColor:C.card2},categoryActive:{backgroundColor:C.lime},categoryText:{fontSize:11,color:C.muted,fontWeight:'700'},categoryTextActive:{color:C.limeInk},
 feature:{marginTop:20,height:280,borderRadius:23,overflow:'hidden',backgroundColor:C.card},featureImage:{flex:1,justifyContent:'flex-end'},featureShade:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(12,10,20,.55)'},featureInfo:{padding:18},featureBadge:{alignSelf:'flex-start',overflow:'hidden',backgroundColor:C.lime,color:C.limeInk,fontSize:9,fontWeight:'900',paddingHorizontal:10,paddingVertical:6,borderRadius:20},featureName:{fontSize:29,fontWeight:'900',color:'#fff',marginTop:10},featureBio:{fontSize:12,lineHeight:18,color:'#E3DDEB',marginTop:4},featureButton:{alignSelf:'flex-start',backgroundColor:C.lime,color:C.limeInk,fontSize:11,fontWeight:'900',paddingHorizontal:13,paddingVertical:10,borderRadius:11,overflow:'hidden',marginTop:12},
 section:{marginTop:26},sectionTitle:{fontSize:18,fontWeight:'900',color:C.fg,letterSpacing:-.3},popularName:{fontSize:10,color:C.fg,fontWeight:'800',marginTop:7},popularMeta:{fontSize:9,color:C.muted,marginTop:2},
 contentTile:{marginBottom:1},contentThumb:{width:'100%',height:190,borderRadius:17,backgroundColor:C.card2},contentTag:{position:'absolute',top:10,left:10,backgroundColor:'rgba(23,21,34,.88)',paddingHorizontal:9,paddingVertical:6,borderRadius:20},contentTagText:{fontSize:9,fontWeight:'900',color:C.lime},contentTitle:{fontSize:14,fontWeight:'800',color:C.fg,marginTop:9},contentMeta:{fontSize:10,color:C.muted,marginTop:4},
 photoPicker:{marginTop:12,minHeight:120,borderWidth:1,borderStyle:'dashed',borderColor:C.border,borderRadius:16,alignItems:'center',justifyContent:'center',overflow:'hidden',backgroundColor:C.bg},photoPreview:{width:'100%',height:190},profilePhotoRow:{flexDirection:'row',alignItems:'center',gap:13,marginTop:15},profilePhoto:{width:64,height:64,borderRadius:32,backgroundColor:C.card2},profilePhotoPlaceholder:{width:64,height:64,borderRadius:32,backgroundColor:C.card2,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:C.border},photoModal:{flex:1,backgroundColor:'#08070D',justifyContent:'center',alignItems:'center',padding:20},photoModalImage:{width:'100%',height:'72%'},photoClose:{position:'absolute',right:20,top:45,zIndex:2,padding:8},photoModalTitle:{fontSize:19,fontWeight:'900',color:C.fg,marginTop:15},adminGrid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginTop:18},adminStat:{width:'48%',flexGrow:1,backgroundColor:C.card,padding:14,borderRadius:16,borderWidth:1,borderColor:C.border},adminValue:{fontSize:16,fontWeight:'900',color:C.lime,marginTop:8},adminRow:{flexDirection:'row',alignItems:'center',gap:12,padding:13,marginTop:9,borderRadius:15,backgroundColor:C.card,borderWidth:1,borderColor:C.border},pageHeading:{marginTop:4},pageTitle:{fontSize:29,fontWeight:'900',color:C.fg,letterSpacing:-.8,marginTop:9,marginBottom:15},emptyText:{color:C.muted,fontSize:12,textAlign:'center',padding:25},emptyCard:{marginTop:22,padding:22,borderWidth:1,borderStyle:'dashed',borderColor:C.border,borderRadius:22,alignItems:'center'},emptyIcon:{fontSize:36,color:C.lime},emptyTitle:{fontSize:16,fontWeight:'900',color:C.fg,textAlign:'center',marginTop:12},
 nav:{flexDirection:'row',paddingHorizontal:6,paddingTop:8,paddingBottom:10,borderTopWidth:1,borderTopColor:C.border,backgroundColor:'rgba(33,30,44,.98)'},navItem:{flex:1,alignItems:'center',paddingVertical:7,borderRadius:13},navActive:{backgroundColor:'#383344'},navIcon:{fontSize:19,color:C.muted},navLabel:{fontSize:8,color:C.muted,marginTop:3},
 infoCard:{marginTop:18,padding:17,backgroundColor:C.card,borderWidth:1,borderColor:C.border,borderRadius:20},cardText:{fontSize:13,color:C.fg,fontWeight:'800'},muted:{fontSize:10,color:C.muted,marginTop:5,lineHeight:15},note:{fontSize:10,lineHeight:16,color:C.muted,marginTop:20},footer:{textAlign:'center',fontSize:8,color:'#716A7D',letterSpacing:1.1,marginTop:30},
 subscriptionRow:{flexDirection:'row',alignItems:'center',gap:11,padding:12,marginTop:10,backgroundColor:C.card,borderRadius:16,borderWidth:1,borderColor:C.border},activeBadge:{color:C.green,backgroundColor:'rgba(127,224,168,.13)',fontSize:10,fontWeight:'900',overflow:'hidden',paddingHorizontal:10,paddingVertical:6,borderRadius:20},txRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:13,borderBottomWidth:1,borderBottomColor:C.border},
 segment:{flexDirection:'row',padding:4,borderRadius:14,backgroundColor:C.card2,marginBottom:15},segmentItem:{flex:1,padding:10,alignItems:'center',borderRadius:11},segmentActive:{backgroundColor:C.lime},segmentText:{fontSize:11,color:C.muted,fontWeight:'700'},segmentTextActive:{color:C.limeInk,fontWeight:'900'},
 balanceCard:{padding:19,borderRadius:20,backgroundColor:'#2D2939',borderWidth:1,borderColor:C.border},balance:{fontSize:29,fontWeight:'900',color:C.lime,marginTop:8,marginBottom:5},field:{backgroundColor:C.bg,borderWidth:1,borderColor:C.border,borderRadius:13,padding:13,color:C.fg,fontSize:12,marginTop:12},actionButton:{marginTop:14,backgroundColor:C.lime,padding:14,borderRadius:13,alignItems:'center'},actionSecondary:{backgroundColor:C.card2,borderWidth:1,borderColor:C.border},actionText:{color:C.limeInk,fontSize:12,fontWeight:'900'},warning:{fontSize:10,color:C.warning,lineHeight:15,marginTop:12},
 modalShade:{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(0,0,0,.62)'},creatorModal:{maxHeight:'92%',backgroundColor:C.bg,borderTopLeftRadius:27,borderTopRightRadius:27,overflow:'hidden'},payModal:{backgroundColor:C.bg,borderTopLeftRadius:27,borderTopRightRadius:27,padding:20,paddingBottom:28},modalHandle:{width:42,height:4,borderRadius:5,backgroundColor:'#665F70',alignSelf:'center',marginVertical:12},creatorCover:{height:175,justifyContent:'flex-start'},coverOverlay:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(10,8,18,.35)'},closeBtn:{alignSelf:'flex-end',margin:12,width:34,height:34,borderRadius:17,backgroundColor:'rgba(20,18,28,.75)',alignItems:'center',justifyContent:'center'},creatorModalName:{fontSize:24,fontWeight:'900',color:C.fg,marginTop:10},offerCard:{marginTop:11,padding:14,borderWidth:1,borderColor:C.border,borderRadius:17,backgroundColor:C.card},offerPrice:{fontSize:13,fontWeight:'900',color:C.lime},modalTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},offerSelect:{padding:12,borderRadius:13,borderWidth:1,borderColor:C.border,backgroundColor:C.card,marginTop:9,flexDirection:'row',justifyContent:'space-between'},offerSelected:{borderColor:C.lime,backgroundColor:'rgba(201,243,106,.08)'},operator:{flex:1,padding:12,borderRadius:13,borderWidth:1,borderColor:C.border,backgroundColor:C.card,alignItems:'center'},operatorActive:{borderColor:C.lime,backgroundColor:'rgba(201,243,106,.08)'}
});
