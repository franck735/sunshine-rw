import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { PageHero } from "@/components/SiteLayout";
import { packs } from "@/lib/data";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services & packs d'installation — Sunrise Ltd" },
      { name: "description", content: "Packs Essentiel, Confort et Premium : visa, banque, SIM, assurance et accompagnement à Kigali." },
      { property: "og:title", content: "Services & packs — Sunrise Ltd" },
      { property: "og:description", content: "Des packs clés en main pour s'installer à Kigali." },
    ],
  }),
  component: Page,
});

const admin = ["Visa étudiant", "Visa de résidence", "Permis de travail", "Renouvellements", "Prise de rendez-vous", "Légalisation de documents"];
const practical = ["Compte bancaire", "Mobile money (MTN, Airtel)", "Carte SIM & internet", "Assurance santé", "Transport"];

function Page() {
  return (
    <>
      <PageHero eyebrow="Services" title="Des packs clés en main, du visa à la carte SIM." text="Choisissez le niveau d'accompagnement qui vous convient. Paiement par carte, mobile money ou virement, en plusieurs étapes." />
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {packs.map((p) => (
            <div key={p.name} className={`flex flex-col rounded-3xl border p-8 ${"highlight" in p && p.highlight ? "border-primary bg-primary text-primary-foreground shadow-soft" : "border-border bg-card"}`}>
              <p className="eyebrow opacity-70">{p.tagline}</p>
              <h3 className="mt-3 text-3xl font-medium">{p.name}</h3>
              <p className="mt-2 text-3xl font-semibold">${p.price}<span className="ml-1 text-sm font-normal opacity-70">USD</span></p>
              <ul className="mt-8 flex-1 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-3 text-sm"><Check className="h-5 w-5 shrink-0 text-sun" />{f}</li>
                ))}
              </ul>
              <Link to="/contact" className={`mt-8 rounded-full px-5 py-3 text-center font-semibold ${"highlight" in p && p.highlight ? "bg-sun text-sun-foreground" : "bg-primary text-primary-foreground"}`}>
                Choisir {p.name}
              </Link>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-6 px-5 pb-24 md:grid-cols-2">
        {[["Visas & administratif", admin], ["Vie pratique", practical]].map(([t, items]) => (
          <div key={t as string} className="rounded-3xl bg-secondary/60 p-8">
            <h3 className="text-2xl font-medium">{t as string}</h3>
            <div className="mt-6 flex flex-wrap gap-2">
              {(items as string[]).map((i) => <span key={i} className="rounded-full bg-card px-4 py-2 text-sm">{i}</span>)}
            </div>
          </div>
        ))}
        <p className="text-sm text-muted-foreground md:col-span-2">Nous préparons, accompagnons et suivons vos démarches ; la décision appartient toujours aux autorités (DGIE, universités).</p>
      </section>
    </>
  );
}
