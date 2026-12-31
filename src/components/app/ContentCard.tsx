import { Link } from "@tanstack/react-router";
import { Lock, Play } from "lucide-react";
import { compact, thumb, type Content } from "@/lib/data";
import { useStore } from "@/lib/store";

export function ContentCard({ c, wide = false, index = 0 }: { c: Content; wide?: boolean; index?: number }) {
  const { canWatch, creatorById } = useStore();
  const cr = creatorById(c.creatorId);
  const open = canWatch(c);
  return (
    <Link to="/watch/$id" params={{ id: c.id }} className={`group block animate-rise ${wide ? "w-72 shrink-0" : ""}`} style={{ animationDelay: `${index * 50}ms` }}>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
        <img src={thumb(c.youtubeId || c.thumbnailId || "jNQXAC9IVRw")} alt="" loading="lazy" className={`size-full object-cover transition-transform duration-500 group-hover:scale-105 ${open ? "" : "brightness-50"}`} />
        <span className="absolute bottom-2 right-2 rounded-md bg-background/80 px-1.5 py-0.5 text-[11px] font-semibold backdrop-blur">{c.duration}</span>
        {c.premium ? (
          <span className={`absolute left-2 top-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${open ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}`}>
            {open ? "✓ Débloqué" : <><Lock className="size-3" /> Premium</>}
          </span>
        ) : (
          <span className="absolute left-2 top-2 rounded-full bg-background/80 px-2 py-0.5 text-[11px] font-bold backdrop-blur">Gratuit</span>
        )}
        <div className="absolute inset-0 grid place-items-center opacity-0 transition-opacity group-hover:opacity-100">
          <div className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">{open ? <Play className="size-5 fill-current" /> : <Lock className="size-5" />}</div>
        </div>
      </div>
      <div className="mt-2.5 flex gap-2.5">
        {cr?.avatar && <img src={cr.avatar} alt="" className="size-8 shrink-0 rounded-full bg-secondary" />}
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-semibold leading-snug">{c.title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{cr?.name} · {compact(c.views)} vues</p>
        </div>
      </div>
    </Link>
  );
}
