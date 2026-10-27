import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { GraduationCap } from "lucide-react";
import { PageHero } from "@/components/SiteLayout";
import { universities } from "@/lib/data";

export const Route = createFileRoute("/universites")({
  head: () => ({
    meta: [
      { title: "Universités à Kigali — Sunrise Ltd" },
      { name: "description", content: "Comparez les universités de Kigali par domaine, niveau, budget et langue d'enseignement." },
      { property: "og:title", content: "Universités à Kigali — Sunrise Ltd" },
      { property: "og:description", content: "Le comparateur d'universités pour étudiants internationaux au Rwanda." },
    ],
  }),
  component: Page,
});

const domains = ["Tous", ...Array.from(new Set(universities.flatMap((u) => u.domains)))];
const levels = ["Tous", "Licence", "Master", "Doctorat"];

function Page() {
  const [domain, setDomain] = useState("Tous");
  const [level, setLevel] = useState("Tous");
  const [budget, setBudget] = useState(30000);
  const list = useMemo(
    () => universities.filter((u) => (domain === "Tous" || u.domains.includes(domain)) && (level === "Tous" || u.levels.includes(level)) && u.fee <= budget),
    [domain, level, budget],
  );
  return (
    <>
      <PageHero eyebrow="Orientation" title="Trouvez l'université qui vous correspond." text="Filtrez par domaine, niveau et budget. Nous préparons ensuite votre dossier de candidature complet." />
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid gap-4 rounded-2xl border border-border bg-card p-6 md:grid-cols-3">
          <label className="text-sm font-semibold">Domaine
            <select value={domain} onChange={(e) => setDomain(e.target.value)} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal">
              {domains.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Niveau
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal">
              {levels.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">Budget annuel max : {budget.toLocaleString("fr-FR")} $
            <input type="range" min={1000} max={30000} step={500} value={budget} onChange={(e) => setBudget(+e.target.value)} className="mt-4 w-full accent-primary" />
          </label>
        </div>
        <p className="mt-8 text-sm text-muted-foreground">{list.length} établissement(s)</p>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {list.map((u) => (
            <article key={u.name} className="rounded-2xl border border-border bg-card p-6 transition hover:shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <GraduationCap className="mt-1 h-6 w-6 text-primary" />
                  <div>
                    <h3 className="text-xl font-medium">{u.name}</h3>
                    <p className="text-sm text-muted-foreground">{u.type} · {u.language}</p>
                  </div>
                </div>
                <p className="whitespace-nowrap text-right"><span className="font-display text-2xl">{u.fee.toLocaleString("fr-FR")} $</span><br /><span className="text-xs text-muted-foreground">/ an (indicatif)</span></p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {[...u.domains, ...u.levels].map((t) => <span key={t} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{t}</span>)}
              </div>
              <Link to="/contact" className="mt-5 inline-block text-sm font-semibold text-primary">Être accompagné pour candidater →</Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
