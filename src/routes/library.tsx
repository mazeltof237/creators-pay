import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Receipt } from "lucide-react";
import { fcfa } from "@/lib/data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/library")({
  head: () => ({ meta: [
    { title: "Mes abonnements — Creators Pay" }, { name: "description", content: "Tes abonnements actifs et l'historique de tes paiements." },
    { property: "og:title", content: "Mes abonnements" }, { property: "og:description", content: "Abonnements et reçus Creators Pay." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Library,
});

function Library() {
  const { subs, txs, userId, creatorById, loading } = useStore();
  const mine = txs.filter((t) => t.userId === userId);
  if(loading)return <p className="p-6">Chargement…</p>;
  if(!userId)return <div className="p-6"><h1 className="font-display text-2xl font-bold">Tes abonnements</h1><Link to="/auth" className="mt-4 block text-primary">Se connecter</Link></div>;
  return (
    <div className="px-5 pt-8">
      <h1 className="font-display text-3xl font-bold">Abonnements</h1>
      {subs.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-border p-8 text-center">
          <Compass className="mx-auto size-10 text-primary" />
          <p className="mt-3 font-semibold">Aucun abonnement pour l'instant</p>
          <p className="mt-1 text-sm text-muted-foreground">Abonne-toi à un créateur pour débloquer ses exclusivités.</p>
          <Link to="/" className="mt-4 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Explorer</Link>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {subs.map((s) => { const c = creatorById(s.creatorId); if(!c)return null; const o = c.offers.find((x) => x.id === s.offerId);
            return (
              <Link key={s.creatorId} to="/creator/$id" params={{ id: c.id }} className="flex items-center gap-3 rounded-2xl bg-card p-3 animate-rise">
                <img src={c.avatar} alt="" className="size-12 rounded-2xl bg-secondary" />
                <div className="min-w-0 flex-1"><p className="truncate font-semibold">{c.name}</p><p className="text-xs text-muted-foreground">{o?.label} · jusqu'au {new Date(s.until).toLocaleDateString("fr-FR")}</p></div>
                <span className="rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-bold text-success">Actif</span>
              </Link>
            ); })}
        </div>
      )}
      <h2 className="mt-10 flex items-center gap-2 font-display text-lg font-bold"><Receipt className="size-5" />Historique</h2>
      <div className="mt-3 divide-y divide-border rounded-2xl bg-card">
        {mine.length === 0 && <p className="p-5 text-sm text-muted-foreground">Tes reçus apparaîtront ici.</p>}
        {mine.map((t) => (
          <div key={t.id} className="flex items-center justify-between p-4">
            <div><p className="text-sm font-semibold">{creatorById(t.creatorId)?.name}</p><p className="text-[11px] text-muted-foreground">{t.id} · {t.operator} · {new Date(t.date).toLocaleDateString("fr-FR")}</p></div>
            <div className="text-right"><p className="text-sm font-bold">{fcfa(t.amount)}</p><p className={`text-[11px] font-semibold ${t.status === "confirmé" ? "text-success" : "text-destructive"}`}>{t.status}</p></div>
          </div>
        ))}
      </div>
    </div>
  );
}
