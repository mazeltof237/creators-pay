import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, Loader2, Smartphone, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { fcfa, type Creator, type Offer } from "@/lib/data";
import { useStore, type Tx } from "@/lib/store";

type Step = "offer" | "method" | "pending" | "done" | "failed";

export function PaySheet({ creator, open, onClose, initialOffer }: { creator: Creator; open: boolean; onClose: () => void; initialOffer?: string }) {
  const { recordPayment, demoMode } = useStore();
  const {user} = useAuth();
  const requestId = useRef("");
  const [error,setError]=useState("");
  const [step, setStep] = useState<Step>("offer");
  const [offer, setOffer] = useState<Offer>(creator.offers.find((o) => o.id === initialOffer) ?? creator.offers[0]!);
  const [op, setOp] = useState<"MTN" | "Orange">("MTN");
  const [phone, setPhone] = useState("");
  const [tx, setTx] = useState<Tx | null>(null);
  const digits = phone.replace(/\D/g, "");
  const valid = /^6\d{8}$/.test(digits);

  useEffect(() => { if (open) { setStep("offer"); setTx(null); setError(""); requestId.current=""; setOffer(creator.offers.find(o=>o.id===initialOffer)??creator.offers[0]!); } }, [open]);
  useEffect(() => {
    if (digits.startsWith("69") || digits.startsWith("655") || digits.startsWith("656") || digits.startsWith("657") || digits.startsWith("658") || digits.startsWith("659")) setOp("Orange");
    else if (digits.startsWith("67") || digits.startsWith("68") || digits.startsWith("650") || digits.startsWith("651") || digits.startsWith("652") || digits.startsWith("653") || digits.startsWith("654")) setOp("MTN");
  }, [digits]);

  const pay = async () => {
    setStep("pending");setError("");
    if(!requestId.current)requestId.current=crypto.randomUUID();
    try {
      const result=await recordPayment({creatorId:creator.id,offerId:offer.id,operator:op,phone:digits,requestId:requestId.current});
      setTx(result);setStep(result.status==='confirmé'?'done':'failed');
      if(result.status!=='confirmé')requestId.current='';
    } catch { setError("Impossible de vérifier l’opération. Réessaie sans créer un nouveau paiement.");setStep('failed'); }
  };
  const fmt = (d: string) => d.replace(/(\d)(\d{0,2})(\d{0,2})(\d{0,2})(\d{0,2})/, (_, a, b, c, e, f) => [a + b, c, e, f].filter(Boolean).join(" "));

  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 flex items-end" role="dialog" aria-modal="true" aria-label="Abonnement Mobile Money">
      <button aria-label="Fermer" className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={step === "pending" ? undefined : onClose} />
      <div className="relative w-full animate-rise rounded-t-[2rem] border-t border-border bg-card p-5 pb-8">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted-foreground/30" />
        <div className="mb-4 flex items-center justify-between">
          {step === "method" ? <button onClick={() => setStep("offer")} className="grid size-9 place-items-center rounded-full bg-secondary" aria-label="Retour"><ChevronLeft className="size-5" /></button> : <span className="size-9" />}
          <div className="flex items-center gap-2"><img src={creator.avatar} alt="" className="size-7 rounded-full bg-secondary" /><span className="text-sm font-semibold">{creator.name}</span></div>
          {step !== "pending" ? <button onClick={onClose} className="grid size-9 place-items-center rounded-full bg-secondary" aria-label="Fermer"><X className="size-4" /></button> : <span className="size-9" />}
        </div>

        {!user ? <div className="py-8 text-center"><h2 className="font-display text-2xl font-bold">Connecte-toi pour t’abonner</h2><Link to="/auth" className="mt-5 block rounded-2xl bg-primary p-4 text-primary-foreground">Se connecter</Link></div> : !demoMode ? <p className="py-8">Les paiements sont indisponibles tant que le prestataire n’est pas configuré.</p> : <><p className="mb-4 rounded-xl bg-warning/10 p-3 text-xs text-warning">Mode démonstration — aucun débit réel, aucun code secret à saisir.</p>
        {step === "offer" && (
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-bold">Choisis ta formule</h2>
            {creator.offers.map((o) => (
              <button key={o.id} onClick={() => setOffer(o)} className={`w-full rounded-2xl border-2 p-4 text-left transition-all ${offer.id === o.id ? "border-primary bg-primary/10" : "border-border bg-secondary/50"}`}>
                <div className="flex items-baseline justify-between">
                  <span className="font-semibold">{o.label}</span>
                  <span className="font-display text-xl font-bold">{fcfa(o.price)}<span className="text-xs font-normal text-muted-foreground"> /{o.period}</span></span>
                </div>
                <ul className="mt-2 space-y-1">{o.perks.map((p) => <li key={p} className="flex items-center gap-2 text-xs text-muted-foreground"><Check className="size-3.5 text-primary" />{p}</li>)}</ul>
              </button>
            ))}
            <button onClick={() => setStep("method")} className="mt-2 h-14 w-full rounded-2xl bg-primary font-semibold text-primary-foreground shadow-glow transition-transform active:scale-[0.98]">Continuer · {fcfa(offer.price)}</button>
          </div>
        )}

        {step === "method" && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold">Paiement Mobile Money</h2>
            <div className="grid grid-cols-2 gap-3">
              {(["MTN", "Orange"] as const).map((o) => (
                <button key={o} onClick={() => setOp(o)} className={`flex items-center gap-2 rounded-2xl border-2 p-3 transition-all ${op === o ? "border-primary bg-primary/10" : "border-border bg-secondary/50"}`}>
                  <span className={`grid size-9 place-items-center rounded-xl text-xs font-black text-primary-foreground ${o === "MTN" ? "bg-mtn" : "bg-orange"}`}>{o === "MTN" ? "MTN" : "OM"}</span>
                  <span className="text-sm font-semibold">{o === "MTN" ? "MoMo" : "Orange Money"}</span>
                </button>
              ))}
            </div>
            <label className="block">
              <span className="text-xs font-medium text-muted-foreground">Numéro de téléphone</span>
              <div className="mt-1.5 flex h-14 items-center gap-2 rounded-2xl border border-input bg-background px-4 focus-within:ring-2 focus-within:ring-ring">
                <span className="text-sm text-muted-foreground">🇨🇲 +237</span>
                <input className="min-w-0 flex-1 bg-transparent text-lg font-semibold tracking-wide outline-hidden placeholder:text-muted-foreground/40" inputMode="numeric" autoFocus value={fmt(digits.slice(0, 9))} onChange={(e) => setPhone(e.target.value)} placeholder="6 77 12 34 56" />
                {valid && <Check className="size-5 text-success" />}
              </div>
            </label>
            <div className="rounded-2xl bg-secondary/60 p-3 text-xs text-muted-foreground">
              <div className="flex justify-between"><span>{offer.label} · 1 {offer.period}</span><span className="font-semibold text-foreground">{fcfa(offer.price)}</span></div>
              <div className="mt-1 flex justify-between"><span>Frais</span><span>Inclus</span></div>
            </div>
            <button disabled={!valid} onClick={pay} className="h-14 w-full rounded-2xl bg-primary font-semibold text-primary-foreground shadow-glow transition-all active:scale-[0.98] disabled:opacity-40 disabled:shadow-none">Payer {fcfa(offer.price)}</button>
            <p className="text-center text-[11px] text-muted-foreground">Démo : un numéro finissant par 0 simule un échec.</p>
          </div>
        )}

        {step === "pending" && (
          <div className="py-6 text-center">
            <div className="relative mx-auto grid size-20 place-items-center">
              <span className="absolute inset-0 animate-pulse-ring rounded-full bg-primary/40" />
              <div className="relative grid size-20 place-items-center rounded-full bg-primary text-primary-foreground"><Smartphone className="size-8" /></div>
            </div>
            <h2 className="mt-6 font-display text-2xl font-bold">Vérification de la démonstration</h2>
            <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">Le serveur enregistre le scénario de test pour le <b className="text-foreground">{fmt(digits)}</b>. Aucun message opérateur ne sera envoyé.</p>
            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground"><Loader2 className="size-4 animate-spin" />Vérification par le serveur…</div>
          </div>
        )}

        {step === "done" && tx && (
          <div className="py-4 text-center">
            <div className="mx-auto grid size-20 animate-rise place-items-center rounded-full bg-success text-primary-foreground"><Check className="size-10" strokeWidth={3} /></div>
            <h2 className="mt-5 font-display text-2xl font-bold">C'est débloqué ! 🎉</h2>
            <p className="mt-1 text-sm text-muted-foreground">Tu as maintenant accès à tous les contenus de {creator.name}.</p>
            <div className="mt-5 space-y-1.5 rounded-2xl border border-dashed border-border p-4 text-left text-xs">
              <Row k="Type" v="Démonstration" /><Row k="Reçu" v={tx.id} /><Row k="Montant" v={fcfa(tx.amount)} /><Row k="Opérateur" v={tx.operator === "MTN" ? "MTN MoMo" : "Orange Money"} /><Row k="Date" v={new Date(tx.date).toLocaleString("fr-FR")} />
            </div>
            <button onClick={onClose} className="mt-5 h-14 w-full rounded-2xl bg-primary font-semibold text-primary-foreground">Regarder maintenant</button>
          </div>
        )}

        {step === "failed" && (
          <div className="py-4 text-center">
            <div className="mx-auto grid size-20 place-items-center rounded-full bg-destructive/20 text-destructive"><X className="size-10" strokeWidth={3} /></div>
            <h2 className="mt-5 font-display text-2xl font-bold">Paiement non confirmé</h2>
            <p className="mt-1 text-sm text-muted-foreground">{error || 'La démonstration n’a pas confirmé le paiement. Aucun montant n’a été débité.'}</p>
            <button onClick={() => setStep("method")} className="mt-6 h-14 w-full rounded-2xl bg-primary font-semibold text-primary-foreground">Réessayer</button>
            <button onClick={onClose} className="mt-2 h-12 w-full rounded-2xl text-sm text-muted-foreground">Annuler</button>
          </div>
        )}</>}
      </div>
    </div>
  );
}
const Row = ({ k, v }: { k: string; v: string }) => <div className="flex justify-between"><span className="text-muted-foreground">{k}</span><span className="font-semibold">{v}</span></div>;
