import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { GraduationCap } from "lucide-react";
import { PageHero } from "@/components/SiteLayout";
import { universities } from "@/lib/data";
import { usePreferences } from "@/lib/preferences";
import campusFallback from "@/assets/students.jpg";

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
const levels = ["Tous", ...Array.from(new Set(universities.flatMap((u) => u.levels)))];

function Page() {
  const { t } = usePreferences();
  const [domain, setDomain] = useState("Tous");
  const [level, setLevel] = useState("Tous");
  const list = useMemo(
    () => universities.filter((u) => (domain === "Tous" || u.domains.includes(domain)) && (level === "Tous" || u.levels.includes(level))),
    [domain, level],
  );
  return (
    <>
      <PageHero eyebrow={t("Orientation")} title={t("Trouvez l'université qui vous correspond.")} text={t("Explorez des établissements au Rwanda selon les domaines, niveaux et langues indiqués. Sunrise peut vous aider à préparer les questions et pièces de candidature à vérifier auprès de chaque université.")} />
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-8 rounded-2xl border border-border bg-secondary/60 p-5 text-sm text-muted-foreground">{t("Établissements et programmes indicatifs : confirmez les détails sur le site officiel de chaque université.")} <a href="mailto:francknyengele735@gmail.com" className="font-semibold text-primary">{t("Nous écrire")}</a></div>
        <div className="grid gap-4 rounded-2xl border border-border bg-card p-6 md:grid-cols-2">
          <label className="text-sm font-semibold">{t("Domaine")}
            <select value={domain} onChange={(e) => setDomain(e.target.value)} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal">
              {domains.map((d) => <option key={d} value={d}>{t(d)}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">{t("Niveau")}
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal">
              {levels.map((d) => <option key={d} value={d}>{t(d)}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-8 text-sm text-muted-foreground">{list.length} {t("établissement(s)")}</p>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {list.map((u) => (
            <article key={u.name} className="overflow-hidden rounded-2xl border border-border bg-card transition hover:shadow-soft">
              <img src={u.image} alt={u.imageAlt} loading="lazy" className="h-52 w-full bg-secondary object-cover" onError={(e) => { e.currentTarget.src = campusFallback; }} />
              <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3">
                  <GraduationCap className="mt-1 h-6 w-6 shrink-0 text-primary" />
                  <div>
                    <h3 className="text-xl font-medium">{u.name}</h3>
                    <p className="text-sm text-muted-foreground">{t(u.type)} · {u.language}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{u.location}</p>
                  </div>
                </div>
              </div>
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("Facultés et domaines d’études")}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {u.domains.map((d) => <span key={d} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">{t(d)}</span>)}
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("Niveaux proposés")}</p>
                <div className="mt-2 flex flex-wrap gap-2">{u.levels.map((studyLevel) => <span key={studyLevel} className="rounded-full border border-border px-3 py-1 text-xs">{t(studyLevel)}</span>)}</div>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <a href={u.source} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary">{t("Visiter le site officiel")} ↗</a>
                <Link to="/contact" className="text-sm font-semibold text-primary">{t("Être accompagné pour candidater →")}</Link>
              </div>
              <a href={u.photoSource} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-muted-foreground">{t("Photo source")}</a>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-8 text-xs text-muted-foreground">{t("Les domaines affichés résument l’offre officielle; les filières exactes, niveaux disponibles, langue d’enseignement, admissions et frais peuvent varier selon le programme.")} {t("Les photos proviennent des sites officiels des établissements ou de leurs partenaires institutionnels.")}</p>
      </section>
    </>
  );
}
