import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { BRAND } from "@/lib/data";
import { useAuth } from "@/hooks/use-auth";
import { localPlatform } from "@/lib/local-platform";

const nav = [
  { to: "/universites", label: "Universités" },
  { to: "/logement", label: "Logement" },
  { to: "/services", label: "Services & packs" },
  { to: "/decouverte", label: "Découverte" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, isSuperAdmin } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    setOpen(false);
    await qc.cancelQueries();
    qc.clear();
    await localPlatform.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-2">
          <img src="/sunrise.svg" alt="" aria-hidden="true" className="h-8 w-8 shrink-0 object-contain" />
          <span className="font-display text-xl font-semibold">{BRAND}</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link to={isAdmin ? "/admin" : "/espace"} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">{isSuperAdmin ? "Super admin" : isAdmin ? "Administration" : "Mon espace"}</Link>
              <button onClick={signOut} className="text-sm text-muted-foreground hover:text-foreground">Déconnexion</button>
            </>
          ) : (
            <>
              <Link to="/auth" className="text-sm font-medium text-muted-foreground hover:text-foreground">Connexion</Link>
              <Link to="/contact" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">Commencer</Link>
            </>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-border px-5 py-4 md:hidden">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block py-2 font-medium">
              {n.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to={isAdmin ? "/admin" : "/espace"} onClick={() => setOpen(false)} className="block py-2 font-medium">{isSuperAdmin ? "Espace super administrateur" : isAdmin ? "Espace administration" : "Mon espace"}</Link>
              <button onClick={signOut} className="block py-2 font-medium">Déconnexion</button>
            </>
          ) : (
            <>
              <Link to="/auth" onClick={() => setOpen(false)} className="block py-2 font-medium">Connexion</Link>
              <Link to="/contact" onClick={() => setOpen(false)} className="block py-2 font-medium">Commencer</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3"><img src="/sunrise.svg" alt="" aria-hidden="true" className="h-8 w-8 shrink-0 object-contain" /><p className="font-display text-3xl">{BRAND}</p></div>
          <p className="mt-3 max-w-sm text-sm opacity-70">Le guichet unique des étudiants internationaux à Kigali : de l'admission à l'installation, puis la découverte du Rwanda.</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="eyebrow opacity-60">Plateforme</p>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="block opacity-80 hover:opacity-100">{n.label}</Link>
          ))}
        </div>
        <div className="space-y-2 text-sm">
          <p className="eyebrow opacity-60">Contact</p>
          <p className="opacity-80">Kigali, Rwanda</p>
          <Link to="/contact" className="block opacity-80 hover:opacity-100">Nous écrire</Link>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10 py-6 text-center text-xs opacity-60">
        Nous préparons et suivons vos dossiers ; la décision finale appartient toujours aux autorités et aux universités.
      </div>
    </footer>
  );
}

export function PageHero({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <section className="border-b border-border bg-secondary/50">
      <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
        <p className="eyebrow text-primary">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-medium md:text-6xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{text}</p>
      </div>
    </section>
  );
}
