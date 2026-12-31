import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Headphones, Music2, Plus, Radio } from "lucide-react";

export const Route = createFileRoute("/music")({
  head: () => ({ meta: [
    { title: "Musique — Creators Pay" },
    { name: "description", content: "Écoute des morceaux et découvre la lecture audio de Creators Pay." },
  ] }),
  component: Music,
});

type Track = { title: string; artist: string; src: string; note: string };
const demo: Track = {
  title: "Creators Pay — Démo instrumentale",
  artist: "Creators Pay Studio",
  src: "/assets/creators-pay-demo.wav",
  note: "Composition originale incluse au projet",
};

function Music() {
  const [tracks, setTracks] = useState<Track[]>([demo]);
  const [selected, setSelected] = useState(0);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const current = tracks[selected] ?? demo;
  function addTrack(e: FormEvent) {
    e.preventDefault();
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) return;
      setTracks((old) => [...old, { title: title.trim() || "Nouveau morceau", artist: "Lien externe", src: parsed.toString(), note: "Audio fourni par URL" }]);
      setSelected(tracks.length);
      setTitle(""); setUrl("");
    } catch { /* URL invalide : le navigateur affiche le champ requis */ }
  }
  return (
    <div className="px-5 pb-8 pt-8">
      <div className="flex items-center gap-3"><div className="grid size-12 place-items-center rounded-2xl bg-brand text-primary-foreground"><Headphones className="size-6"/></div><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Creators Pay Audio</p><h1 className="font-display text-2xl font-bold">Espace musique</h1></div></div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Écoute le morceau de démonstration ou ajoute une piste audio hébergée sur une URL publique. Les formats MP3, WAV et M4A sont généralement pris en charge par le navigateur.</p>
      <section className="mt-6 rounded-3xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary"><Radio className="size-4"/> EN COURS DE LECTURE</div>
        <div className="mt-5 grid aspect-square place-items-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_25%_25%,#26c6a6,transparent_38%),radial-gradient(circle_at_75%_70%,#4f8cff,transparent_42%),#101522]"><div className="grid size-32 place-items-center rounded-full border border-white/30 bg-white/10 shadow-2xl backdrop-blur"><Music2 className="size-16 text-white"/></div></div>
        <h2 className="mt-5 font-display text-xl font-bold">{current.title}</h2><p className="mt-1 text-sm text-muted-foreground">{current.artist}</p>
        <audio key={current.src} className="mt-5 w-full" controls preload="metadata" src={current.src}>Ton navigateur ne prend pas en charge la lecture audio.</audio>
        <p className="mt-2 text-xs text-muted-foreground">{current.note}</p>
      </section>
      <section className="mt-7"><h2 className="font-display text-lg font-bold">Ma playlist</h2><div className="mt-3 space-y-2">{tracks.map((track, i) => <button key={`${track.src}-${i}`} onClick={() => setSelected(i)} className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${selected===i?'border-primary bg-primary/10':'border-border bg-card'}`}><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary"><Music2 className="size-5"/></div><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{track.title}</span><span className="block text-xs text-muted-foreground">{track.artist}</span></span><span className="text-xs text-primary">{selected===i?'Sélectionné':'Écouter'}</span></button>)}</div></section>
      <section className="mt-7 rounded-3xl border border-border bg-card p-4"><h2 className="flex items-center gap-2 font-display text-lg font-bold"><Plus className="size-5"/> Ajouter une musique</h2><form onSubmit={addTrack} className="mt-4 space-y-3"><label className="block text-sm">Titre<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Nom du morceau" className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"/></label><label className="block text-sm">URL directe du fichier audio<input required type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://exemple.com/musique.mp3" className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"/></label><button className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground">Ajouter à la playlist</button></form></section>
      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Important : seuls les fichiers audio accessibles publiquement ou via une URL autorisée peuvent être lus. Pour une diffusion commerciale, utilise des morceaux dont tu possèdes les droits ou une licence de diffusion. Le lecteur web ne téléverse pas les fichiers sur Supabase.</p>
    </div>
  );
}
