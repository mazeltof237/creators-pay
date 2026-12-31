export type Offer = { id: string; label: string; price: number; period: "mois" | "an"; perks: string[] };
export type Creator = {
  id: string; name: string; handle: string; avatar: string; cover: string; category: string;
  bio: string; subscribers: number; verified: boolean; offers: Offer[]; approved?: boolean; ownerId?: string;
};
export type Content = {
  id: string; creatorId: string; title: string; description: string; category: string;
  youtubeId: string; thumbnailId?: string; premium: boolean; duration: string; views: number; status: "publié" | "brouillon" | "en revue";
};

export const CATEGORIES = ["Tout", "Musique", "Tech", "Cuisine", "Business", "Humour", "Sport"] as const;

const av = (seed: string) => `https://api.dicebear.com/9.x/notionists/svg?seed=${seed}&backgroundColor=c0aede,b6e3f4,d1d4f9,ffd5dc`;
export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export const CREATORS: Creator[] = [
  { id: "amina", name: "Amina Beats", handle: "@aminabeats", avatar: av("Amina"), cover: "9bZkp7q19f0", category: "Musique",
    bio: "Productrice afro-urbaine à Douala. Masterclasses, making-of et sessions studio exclusives.", subscribers: 12840, verified: true,
    offers: [
      { id: "amina-m", label: "Fan", price: 1500, period: "mois", perks: ["Sessions studio exclusives", "Accès anticipé aux sons"] },
      { id: "amina-y", label: "Fan annuel", price: 15000, period: "an", perks: ["Tout l'offre Fan", "2 mois offerts", "Live mensuel privé"] },
    ] },
  { id: "kevin", name: "Kevin Codes", handle: "@kevincodes", avatar: av("Kevin"), cover: "kJQP7kiw5Fk", category: "Tech",
    bio: "Développeur mobile. Je t'apprends React Native et le développement cloud de zéro à la mise en production.", subscribers: 8420, verified: true,
    offers: [
      { id: "kevin-m", label: "Apprenant", price: 2500, period: "mois", perks: ["Cours vidéo complets", "Code source des projets"] },
      { id: "kevin-y", label: "Pro", price: 25000, period: "an", perks: ["Tout l'offre Apprenant", "Revue de code mensuelle"] },
    ] },
  { id: "mama", name: "Chez Mama Ndolé", handle: "@mamandole", avatar: av("Mama"), cover: "OPf0YbXqDm0", category: "Cuisine",
    bio: "Recettes camerounaises authentiques, du ndolé au poulet DG, pas à pas.", subscribers: 21300, verified: true,
    offers: [{ id: "mama-m", label: "Gourmet", price: 1000, period: "mois", perks: ["Recettes premium", "Fiches PDF"] }] },
  { id: "serge", name: "Serge Business", handle: "@sergebiz", avatar: av("Serge"), cover: "RgKAFK5djSk", category: "Business",
    bio: "Entrepreneuriat en Afrique centrale : lancer, financer et faire grandir son activité.", subscribers: 5630, verified: false,
    offers: [{ id: "serge-m", label: "Entrepreneur", price: 3000, period: "mois", perks: ["Études de cas", "Modèles de business plan"] }] },
  { id: "tchop", name: "Tchop & Rire", handle: "@tchoprire", avatar: av("Tchop"), cover: "fJ9rUzIMcZQ", category: "Humour",
    bio: "Sketchs du quotidien camerounais. Le bonus du vendredi est réservé aux abonnés.", subscribers: 40210, verified: true,
    offers: [{ id: "tchop-m", label: "Rieur", price: 500, period: "mois", perks: ["Sketchs bonus", "Bêtisiers"] }] },
];

export const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(Math.round(n)).replace(/\u202f/g, " ")} FCFA`;
export const compact = (n: number) => new Intl.NumberFormat("fr-FR", { notation: "compact" }).format(n);

/** Revenu créateur = montant payé – commission de la plateforme – frais applicables. */
export function splitPayment(amount: number, commissionRate: number, feeRate: number) {
  const commission = Math.round(amount * commissionRate);
  const fees = Math.round(amount * feeRate);
  return { gross: amount, commission, fees, net: amount - commission - fees };
}

export function parseYouTubeId(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = url.pathname.split('/')[1] ?? null;
    else if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v');
      else if (/^\/(embed|shorts|live)\//.test(url.pathname)) id = url.pathname.split('/')[2] ?? null;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}
