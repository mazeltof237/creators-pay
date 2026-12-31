import { Link, useRouterState } from "@tanstack/react-router";
import { Compass, Library, LayoutDashboard, Shield, UserRound, Music2 } from "lucide-react";
import { useStore } from "@/lib/store";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Découvrir", icon: Compass },
  { to: "/library", label: "Abonnements", icon: Library },
  { to: "/music", label: "Musique", icon: Music2 },
  { to: "/studio", label: "Studio", icon: LayoutDashboard },
  { to: "/account", label: "Profil", icon: UserRound },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const s=useStore();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const hideNav = path.startsWith("/watch");
  return (
    <div className="min-h-screen bg-background md:flex md:items-center md:justify-center md:gap-16 md:py-8">
      <aside className="hidden max-w-sm md:block">
        <Logo />
        <h1 className="mt-6 font-display text-5xl font-bold leading-[1.05] tracking-tight">
          Soutiens tes créateurs.<br /><span className="text-brand">En un tap.</span>
        </h1>
        <p className="mt-4 text-muted-foreground">Abonne-toi avec MTN MoMo ou Orange Money et débloque instantanément leurs contenus exclusifs.</p>
        <p className="mt-3 text-xs text-warning">Version de démonstration : aucun débit Mobile Money réel.</p>
      </aside>
      <div className="relative mx-auto flex min-h-screen w-full max-w-[430px] flex-col overflow-hidden bg-background md:h-[860px] md:min-h-0 md:rounded-[2.75rem] md:border-[10px] md:border-secondary md:shadow-glow">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-glow" />
        <main className="no-scrollbar relative flex-1 overflow-y-auto pb-28">{s.suspended && path!=="/account" && path!=="/auth" ? <div className="p-6"><h1 className="font-display text-2xl font-bold">Compte suspendu</h1><Link to="/account" className="mt-5 block text-primary">Mon profil et déconnexion</Link></div> : children}{s.isAdmin && path!=="/admin" && <Link to="/admin" className="mx-5 mt-6 flex items-center gap-2 rounded-2xl border border-border p-3 text-xs text-muted-foreground"><Shield className="size-4"/>Administration</Link>}</main>
        {!hideNav && (
          <nav className="absolute inset-x-3 bottom-3 z-30 grid grid-cols-5 rounded-3xl border border-border bg-card/80 p-1.5 backdrop-blur-xl">
            {NAV.map(({ to, label, icon: Icon }) => {
              const active = to === "/" ? path === "/" || path.startsWith("/creator") : path.startsWith(to);
              return (
                <Link key={to} to={to} className={`flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-medium transition-all ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                  <Icon className="size-5" strokeWidth={active ? 2.4 : 1.8} />
                  {label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <img src="/creators-pay-logo.svg" alt="" className="size-9 rounded-xl" />
      <span className="font-display text-lg font-bold tracking-tight">Creators<span className="text-primary">Pay</span></span>
    </div>
  );
}
