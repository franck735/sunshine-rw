import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { BRAND } from "@/lib/data";

const nav = [
  { to: "/universites", label: "Universités" },
  { to: "/logement", label: "Logement" },
  { to: "/services", label: "Services & packs" },
  { to: "/decouverte", label: "Découverte" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary font-display text-lg text-primary-foreground">M</span>
          <span className="font-display text-xl font-semibold">{BRAND}</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link to="/contact" className="hidden rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 md:inline-flex">
          Commencer
        </Link>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-border px-5 py-4 md:hidden">
          {[...nav, { to: "/contact", label: "Commencer" } as const].map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block py-2 font-medium">
              {n.label}
            </Link>
          ))}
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
          <p className="font-display text-3xl">{BRAND}</p>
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
