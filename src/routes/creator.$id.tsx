import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, BadgeCheck, Check } from "lucide-react";
import { compact, fcfa, thumb } from "@/lib/data";
import { useStore } from "@/lib/store";
import { ContentCard } from "@/components/app/ContentCard";
import { PaySheet } from "@/components/app/PaySheet";

export const Route = createFileRoute("/creator/$id")({
  head: () => ({ meta: [
    { title: 'Profil créateur — Creators Pay' }, { name: 'description', content: 'Découvre les contenus et offres de ton créateur.' },
    { property: 'og:title', content: 'Profil créateur' }, { property: 'og:description', content: 'Offres et contenus Creators Pay.' },
    { property: 'og:type', content: 'profile' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  errorComponent: () => <p className="p-8 text-center">Impossible de charger ce profil.</p>,
  notFoundComponent: () => <p className="p-8 text-center">Créateur introuvable.</p>,
  component: CreatorPage,
});

function CreatorPage() {
  const { id } = Route.useParams();
  const { contents, isSubscribed, creatorById, loading, error, reload } = useStore();
  const cr = creatorById(id);
  const [open, setOpen] = useState(false);
  if(loading)return <p className="p-6">Chargement…</p>;
  if(error)return <button className="p-6 text-primary" onClick={reload}>Réessayer</button>;
  if(!cr)throw notFound();
  const subbed = isSubscribed(cr.id);
  const items = contents.filter((c) => c.creatorId === cr.id && c.status === "publié");
  const premiumCount = items.filter((c) => c.premium).length;

  return (
    <div>
      <div className="relative h-52">
        <img src={thumb(cr.cover)} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-background to-background/10" />
        <Link to="/" className="absolute left-4 top-5 grid size-10 place-items-center rounded-full bg-background/70 backdrop-blur" aria-label="Retour"><ArrowLeft className="size-5" /></Link>
      </div>
      <div className="relative -mt-14 px-5">
        {cr.avatar && <img src={cr.avatar} alt="" className="size-24 rounded-3xl border-4 border-background bg-secondary" />}
        <h1 className="mt-3 flex items-center gap-1.5 font-display text-2xl font-bold">{cr.name}{cr.verified && <BadgeCheck className="size-5 text-primary" />}</h1>
        <p className="text-sm text-muted-foreground">{cr.handle} · {cr.category}</p>
        <p className="mt-3 text-sm leading-relaxed">{cr.bio}</p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[[compact(cr.subscribers), "abonnés"], [items.length, "contenus"], [premiumCount, "exclusifs"]].map(([v, l]) => (
            <div key={l} className="rounded-2xl bg-card py-3"><p className="font-display text-lg font-bold">{v}</p><p className="text-[11px] text-muted-foreground">{l}</p></div>
          ))}
        </div>

        {subbed ? (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm"><Check className="size-5 text-primary" />Tu es abonné·e — tout est débloqué.</div>
        ) : (
          <div className="mt-4 rounded-3xl bg-brand p-[1.5px]">
            <div className="rounded-[calc(1.5rem-1.5px)] bg-card p-4">
              <p className="text-xs text-muted-foreground">Débloque {premiumCount} contenus exclusifs</p>
              <p className="mt-1 font-display text-2xl font-bold">{fcfa(cr.offers[0]!.price)}<span className="text-sm font-normal text-muted-foreground"> /{cr.offers[0]!.period}</span></p>
              <button onClick={() => setOpen(true)} className="mt-3 h-12 w-full rounded-2xl bg-primary font-semibold text-primary-foreground shadow-glow active:scale-[0.98]">S'abonner avec Mobile Money</button>
            </div>
          </div>
        )}

        <h2 className="mt-8 font-display text-lg font-bold">Contenus</h2>
        <div className="mt-3 grid gap-6">{items.map((c, i) => <ContentCard key={c.id} c={c} index={i} />)}</div>
      </div>
      <PaySheet creator={cr} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
