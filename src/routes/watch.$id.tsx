import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { compact, fcfa, thumb } from "@/lib/data";
import { useStore } from "@/lib/store";
import { ContentCard } from "@/components/app/ContentCard";
import { PaySheet } from "@/components/app/PaySheet";

export const Route = createFileRoute("/watch/$id")({
  head: () => ({ meta: [
    { title: 'Lecture — Creators Pay' }, { name: 'description', content: 'Regarde les contenus auxquels tu as accès.' },
    { property: 'og:title', content: 'Lecture Creators Pay' }, { property: 'og:description', content: 'Contenus et abonnements.' },
    { property: 'og:type', content: 'video.other' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  notFoundComponent: () => <p className="p-8 text-center">Contenu introuvable.</p>,
  component: Watch,
});

function Watch() {
  const { id } = Route.useParams();
  const router = useRouter();
  const { contents, canWatch, creatorById, loading, error, reload } = useStore();
  const [open, setOpen] = useState(false);
  const c = contents.find((x) => x.id === id);
  if(loading)return <p className="p-6">Chargement…</p>;
  if(error)return <button className="p-6 text-primary" onClick={reload}>Réessayer</button>;
  if (!c) throw notFound();
  const cr = creatorById(c.creatorId);
  if(!cr)throw notFound();
  const allowed = canWatch(c);
  const more = contents.filter((x) => x.creatorId === c.creatorId && x.id !== c.id && x.status === "publié");

  return (
    <div className="pb-6">
      <div className="sticky top-0 z-20 bg-background">
        <div className="relative aspect-video bg-muted">
          {allowed ? (
            <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${c.youtubeId}?autoplay=1&rel=0`} title={c.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          ) : (
            <>
              <img src={thumb(c.thumbnailId || cr.cover)} alt="" className="size-full object-cover blur-md brightness-50" />
              <div className="absolute inset-0 grid place-items-center p-6 text-center">
                <div>
                  <div className="mx-auto grid size-14 place-items-center rounded-full bg-accent"><Lock className="size-6" /></div>
                  <p className="mt-3 font-display text-lg font-bold">Contenu réservé aux abonnés</p>
                  <button onClick={() => setOpen(true)} className="mt-3 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow">Débloquer · {fcfa(cr.offers[0]!.price)}</button>
                </div>
              </div>
            </>
          )}
        </div>
        <button onClick={() => router.history.back()} className="absolute left-3 top-3 grid size-9 place-items-center rounded-full bg-background/70 backdrop-blur" aria-label="Retour"><ArrowLeft className="size-5" /></button>
      </div>
      <div className="px-5 pt-4">
        <h1 className="font-display text-xl font-bold leading-snug">{c.title}</h1>
        <p className="mt-1 text-xs text-muted-foreground">{compact(c.views)} vues · {c.duration} · {c.premium ? "Premium" : "Gratuit"}</p>
        <Link to="/creator/$id" params={{ id: cr.id }} className="mt-4 flex items-center gap-3 rounded-2xl bg-card p-3">
          <img src={cr.avatar} alt="" className="size-11 rounded-full bg-secondary" />
          <div className="min-w-0 flex-1"><p className="truncate font-semibold">{cr.name}</p><p className="text-xs text-muted-foreground">{compact(cr.subscribers)} abonnés</p></div>
          <span className="rounded-xl bg-secondary px-3 py-2 text-xs font-semibold">Voir le profil</span>
        </Link>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.description}</p>
        {more.length > 0 && <><h2 className="mt-8 font-display text-lg font-bold">Du même créateur</h2><div className="mt-3 grid gap-6">{more.map((m, i) => <ContentCard key={m.id} c={m} index={i} />)}</div></>}
      </div>
      <PaySheet creator={cr} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
