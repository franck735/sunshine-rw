import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardCheck, Compass, GraduationCap, Home, Target } from "lucide-react";
import { PageHero } from "@/components/SiteLayout";
import { usePreferences } from "@/lib/preferences";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "À propos — Sunrise Ltd" },
      {
        name: "description",
        content:
          "Découvrez la mission de Sunrise Ltd, les difficultés que nous aidons à résoudre et notre accompagnement pour préparer un séjour d’études au Rwanda.",
      },
      { property: "og:title", content: "À propos de Sunrise Ltd" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = usePreferences();
  const challenges = [
    {
      icon: Compass,
      title: "Des informations difficiles à réunir",
      text: "Les futurs étudiants doivent souvent consulter plusieurs sources pour comparer les établissements, comprendre les démarches et préparer leur arrivée.",
    },
    {
      icon: ClipboardCheck,
      title: "Des démarches qui manquent de clarté",
      text: "Sans étapes organisées, il est facile d’oublier une pièce, une échéance ou une formalité liée au dossier.",
    },
    {
      icon: Home,
      title: "Une installation à préparer à distance",
      text: "Le logement, le transport à l’arrivée et les besoins pratiques demandent une préparation adaptée à la ville, au budget et au calendrier de chacun.",
    },
  ];
  const objectives = [
    "Rassembler les repères utiles sur les études, les démarches et l’installation au Rwanda.",
    "Aider chaque personne à décrire son projet, ses besoins et son plan de voyage.",
    "Organiser les étapes du dossier selon le pack choisi et faciliter le suivi avec l’équipe.",
    "Présenter clairement les informations demandées, leur usage et les autorisations nécessaires.",
  ];

  return (
    <>
      <PageHero
        eyebrow="À propos"
        title="Faciliter la préparation d’un projet d’études au Rwanda."
        text="Sunrise Ltd accompagne les étudiants internationaux qui préparent leur arrivée à Kigali : orientation, préparation administrative, installation et découverte du pays."
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-[0.8fr_1.2fr] md:py-20">
        <div>
          <p className="eyebrow text-primary">{t("Notre mission")}</p>
          <h2 className="mt-3 text-3xl font-medium md:text-4xl">
            {t("Transformer un parcours complexe en étapes plus simples à préparer.")}
          </h2>
        </div>
        <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
          <p>
            {t(
              "Sunrise aide les étudiants internationaux à mieux organiser leur projet d’études et leur installation au Rwanda. La plateforme rassemble des informations d’orientation et des outils de suivi de dossier au même endroit.",
            )}
          </p>
          <p>
            {t(
              "Nous apportons un accompagnement pratique selon le pack choisi. Les admissions, visas, permis et autres décisions officielles restent du ressort des universités et des autorités compétentes.",
            )}
          </p>
        </div>
      </section>

      <section className="bg-secondary/50">
        <div className="mx-auto max-w-7xl px-5 py-16 md:py-20">
          <p className="eyebrow text-primary">{t("Les difficultés auxquelles nous répondons")}</p>
          <h2 className="mt-3 max-w-3xl text-3xl font-medium md:text-4xl">
            {t("Préparer son arrivée implique plusieurs décisions et démarches.")}
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {challenges.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl border border-border bg-card p-6">
                <Icon className="h-6 w-6 text-primary" />
                <h3 className="mt-5 text-xl font-medium">{t(title)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t(text)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 md:py-20">
        <div className="rounded-3xl bg-ink p-8 text-ink-foreground md:p-10">
          <Target className="h-7 w-7 text-sun" />
          <h2 className="mt-5 text-3xl font-medium">{t("Nos objectifs")}</h2>
          <ul className="mt-6 space-y-4">
            {objectives.map((objective) => (
              <li key={objective} className="flex gap-3 text-sm leading-relaxed">
                <span className="text-sun">✓</span>
                <span>{t(objective)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow text-primary">{t("Notre accompagnement")}</p>
          <h2 className="mt-3 text-3xl font-medium">
            {t("Un parcours organisé selon votre projet et le pack choisi.")}
          </h2>
          <ol className="mt-8 space-y-5">
            {(
              [
                [
                  "01",
                  "Présentez votre projet",
                  "Créez votre compte et indiquez votre identité, votre motif de venue, votre plan de voyage et vos besoins.",
                ],
                [
                  "02",
                  "Choisissez votre accompagnement",
                  "Comparez les packs et précisez les services dont vous avez besoin.",
                ],
                [
                  "03",
                  "Suivez votre dossier",
                  "Retrouvez les étapes, transmettez les éléments demandés et consultez le suivi après la validation du paiement.",
                ],
              ] as const
            ).map(([number, title, text]) => (
              <li key={number} className="flex gap-4 border-b border-border pb-5">
                <span className="font-display text-3xl text-primary">{number}</span>
                <div>
                  <h3 className="font-semibold">{t(title)}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t(text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-5 pb-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center md:p-12">
          <div className="flex gap-4">
            <GraduationCap className="mt-1 h-7 w-7 shrink-0 text-sun" />
            <div>
              <h2 className="text-3xl font-medium">{t("Vous préparez un projet au Rwanda ?")}</h2>
              <p className="mt-2 opacity-80">
                {t("Parlez-nous de votre situation et des services dont vous avez besoin.")}
              </p>
            </div>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-sun px-6 py-3 font-semibold text-sun-foreground"
          >
            {t("Nous contacter")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
