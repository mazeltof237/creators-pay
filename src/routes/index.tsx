import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Search, Sparkles } from "lucide-react";
import { CATEGORIES, compact, thumb } from "@/lib/data";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { ContentCard } from "@/components/app/ContentCard";
import { Logo } from "@/components/app/AppShell";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Creators Pay — Découvre et soutiens tes créateurs" },
    { name: "description", content: "Contenus exclusifs de créateurs africains, débloqués en un tap avec MTN MoMo ou Orange Money." },
    { property: "og:title", content: "Creators Pay" },
    { property: "og:description", content: "Soutiens tes créateurs favoris via Mobile Money." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  const { contents, creators, loading, error, reload } = useStore();
  const { user, ready } = useAuth();
  const [cat, setCat] = useState<string>("Tout");
  const [q, setQ] = useState("");
  const published = contents.filter((c) => c.status === "publié");
  const list = published.filter((c) => (cat === "Tout" || c.category === cat) && (q === "" || `${c.title} ${creators.find((x) => x.id === c.creatorId)?.name}`.toLowerCase().includes(q.toLowerCase())));
  const hero = creators[0];
  const browsing = q !== "" || cat !== "Tout";

  return (
    <div className="relative px-5 pt-6">
      <header className="flex items-center justify-between">
        <Logo />
        <Link to={user ? "/account" : "/auth"} className="rounded-xl bg-secondary px-3 py-2 text-xs font-semibold">{!ready ? "Un instant…" : user ? "Mon profil" : "Se connecter"}</Link>
      </header>

      <div className="mt-6 flex h-12 items-center gap-2 rounded-2xl border border-border bg-card px-4 focus-within:ring-2 focus-within:ring-ring">
        <Search className="size-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Créateurs, vidéos…" className="flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground" aria-label="Rechercher" />
      </div>

      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5">
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all ${cat === c ? "bg-foreground text-background" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>{c}</button>
        ))}
      </div>

      {!browsing && hero && (
        <>
          <Link to="/creator/$id" params={{ id: hero.id }} className="relative mt-6 block overflow-hidden rounded-3xl animate-rise">
            <img src={thumb(hero.cover)} alt="" className="aspect-[4/3] w-full object-cover" fetchPriority="high" />
            <div className="absolute inset-0 bg-linear-to-t from-background via-background/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground"><Sparkles className="size-3" />Créatrice de la semaine</span>
              <h2 className="mt-2 font-display text-3xl font-bold leading-tight">{hero.name}</h2>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{hero.bio}</p>
              <span className="mt-3 inline-block rounded-xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background">S'abonner dès {hero.offers[0]!.price} F</span>
            </div>
          </Link>

          <section className="mt-8">
            <h3 className="font-display text-lg font-bold">Créateurs populaires</h3>
            <div className="no-scrollbar -mx-5 mt-3 flex gap-4 overflow-x-auto px-5">
              {creators.map((c) => (
                <Link key={c.id} to="/creator/$id" params={{ id: c.id }} className="w-20 shrink-0 text-center">
                  <div className="rounded-full bg-brand p-0.5"><img src={c.avatar} alt="" className="size-[76px] rounded-full border-2 border-background bg-secondary" /></div>
                  <p className="mt-1.5 truncate text-xs font-semibold">{c.name.split(" ")[0]}{c.verified && <BadgeCheck className="ml-0.5 inline size-3 text-primary" />}</p>
                  <p className="text-[10px] text-muted-foreground">{compact(c.subscribers)}</p>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

      {loading && <p role="status" className="mt-8 text-sm text-muted-foreground">Chargement du catalogue…</p>}
      {error && <div role="alert" className="mt-8"><p>Le catalogue est indisponible.</p><button onClick={reload} className="mt-2 text-primary">Réessayer</button></div>}
      <section className="mt-8">
        <h3 className="font-display text-lg font-bold">{browsing ? `${list.length} résultat${list.length > 1 ? "s" : ""}` : "Pour toi"}</h3>
        <div className="mt-3 grid gap-6">
          {list.map((c, i) => <ContentCard key={c.id} c={c} index={i} />)}
          {!loading && !error && list.length === 0 && <p className="rounded-2xl bg-card p-8 text-center text-sm text-muted-foreground">Aucun contenu ne correspond. Essaie une autre catégorie.</p>}
        </div>
      </section>
    </div>
  );
}
