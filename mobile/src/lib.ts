import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key, { auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }) : null;

export type Offer = { id:string; label:string; price:number; period:'mois'|'an'; perks:string[] };
export type Creator = { id:string; name:string; handle:string; avatar:string; cover:string; category:string; bio:string; subscribers:number; verified:boolean; offers:Offer[]; approved?:boolean; ownerId?:string };
const av=(seed:string)=>`https://api.dicebear.com/9.x/notionists/svg?seed=${seed}&backgroundColor=c0aede,b6e3f4,d1d4f9,ffd5dc`;
export const CREATORS:Creator[]=[
 {id:'amina',name:'Amina Beats',handle:'@aminabeats',avatar:av('Amina'),cover:'9bZkp7q19f0',category:'Musique',bio:'Productrice afro-urbaine à Douala. Masterclasses, making-of et sessions studio exclusives.',subscribers:12840,verified:true,offers:[{id:'amina-m',label:'Fan',price:1500,period:'mois',perks:['Sessions studio exclusives','Accès anticipé aux sons']},{id:'amina-y',label:'Fan annuel',price:15000,period:'an',perks:['Tout l’offre Fan','2 mois offerts','Live mensuel privé']}]},
 {id:'kevin',name:'Kevin Codes',handle:'@kevincodes',avatar:av('Kevin'),cover:'kJQP7kiw5Fk',category:'Tech',bio:'Développeur mobile. Je t’apprends React Native et le développement cloud de zéro à la mise en production.',subscribers:8420,verified:true,offers:[{id:'kevin-m',label:'Apprenant',price:2500,period:'mois',perks:['Cours vidéo complets','Code source des projets']},{id:'kevin-y',label:'Pro',price:25000,period:'an',perks:['Tout l’offre Apprenant','Revue de code mensuelle']}]},
 {id:'mama',name:'Chez Mama Ndolé',handle:'@mamandole',avatar:av('Mama'),cover:'OPf0YbXqDm0',category:'Cuisine',bio:'Recettes camerounaises authentiques, du ndolé au poulet DG, pas à pas.',subscribers:21300,verified:true,offers:[{id:'mama-m',label:'Gourmet',price:1000,period:'mois',perks:['Recettes premium','Fiches PDF']}]},
 {id:'serge',name:'Serge Business',handle:'@sergebiz',avatar:av('Serge'),cover:'RgKAFK5djSk',category:'Business',bio:'Entrepreneuriat en Afrique centrale : lancer, financer et faire grandir son activité.',subscribers:5630,verified:false,offers:[{id:'serge-m',label:'Entrepreneur',price:3000,period:'mois',perks:['Études de cas','Modèles de business plan']}]},
 {id:'tchop',name:'Tchop & Rire',handle:'@tchoprire',avatar:av('Tchop'),cover:'fJ9rUzIMcZQ',category:'Humour',bio:'Sketchs du quotidien camerounais. Le bonus du vendredi est réservé aux abonnés.',subscribers:40210,verified:true,offers:[{id:'tchop-m',label:'Rieur',price:500,period:'mois',perks:['Sketchs bonus','Bêtisiers']}]}
];
export const CATEGORIES=['Tout','Musique','Tech','Cuisine','Business','Humour','Sport'];
export const thumb=(id:string)=>`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const fcfa=(n:number)=>`${new Intl.NumberFormat('fr-FR').format(Math.round(n)).replace(/\\u202f/g,' ')} FCFA`;
export const compact=(n:number)=>new Intl.NumberFormat('fr-FR',{notation:'compact'}).format(n);
