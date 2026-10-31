import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { PageHero } from "@/components/SiteLayout";
import { localPlatform } from "@/lib/local-platform";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Préparer mon arrivée — Sunrise Ltd" },
      { name: "description", content: "Décrivez votre projet d'études à Kigali et conservez votre demande dans votre espace local." },
      { property: "og:title", content: "Préparer mon arrivée — Sunrise Ltd" },
      { property: "og:description", content: "Créez votre dossier d'accompagnement pour Kigali." },
    ],
  }),
  component: Page,
});

const field = "mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal";

const opt = (n: number) => z.string().trim().max(n).optional().transform((v) => v || null);
const schema = z.object({
  full_name: z.string().trim().min(1, "Nom requis").max(100),
  email: z.string().trim().email("Email invalide").max(255),
  country: opt(100),
  profile_type: opt(60),
  pack: opt(40),
  arrival: opt(20),
  message: opt(2000),
});

function Page() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <PageHero eyebrow="Commencer" title="Parlez-nous de votre projet." text="Présentez votre projet d’études ou de séjour. Nous vous aiderons à identifier les prochaines étapes et le pack adapté." />
      <section className="mx-auto grid max-w-5xl gap-8 px-5 py-16 md:grid-cols-[1fr_2fr]">
        <aside className="h-fit rounded-3xl bg-secondary p-7">
          <p className="eyebrow text-primary">Contact direct</p>
          <h2 className="mt-3 text-2xl font-medium">Une question ? Parlons-en.</h2>
          <a className="mt-5 block font-semibold text-primary" href="tel:+250799909655">+250 799 909 655</a>
          <a className="mt-2 block break-all font-semibold text-primary" href="mailto:francknyengele735@gmail.com">francknyengele735@gmail.com</a>
          <p className="mt-5 text-sm text-muted-foreground">Votre formulaire est enregistré dans le navigateur utilisé. Pour nous contacter directement, appelez-nous ou envoyez-nous un email.</p>
        </aside>
        {sent ? (
          <div className="rounded-3xl bg-secondary p-10 text-center">
            <h2 className="text-3xl font-medium">Merci, demande reçue !</h2>
            <p className="mt-3 text-muted-foreground">Votre demande a été enregistrée dans ce navigateur. Pour nous la transmettre, contactez-nous directement par téléphone ou email.</p>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const p = schema.safeParse(Object.fromEntries(f));
              if (!p.success) { toast.error(p.error.issues[0]?.message ?? "Erreur"); return; }
              setBusy(true);
              try { await localPlatform.submitContact(p.data); }
              catch { setBusy(false); toast.error("Enregistrement impossible dans ce navigateur."); return; }
              setBusy(false);
              setSent(true);
              toast.success("Demande enregistrée sur cet appareil");
            }}
            className="grid gap-5 rounded-3xl border border-border bg-card p-8 md:grid-cols-2"
          >
            <label className="text-sm font-semibold">Nom complet<input name="full_name" required maxLength={100} className={field} /></label>
            <label className="text-sm font-semibold">Email<input name="email" required type="email" maxLength={255} className={field} /></label>
            <label className="text-sm font-semibold">Pays d'origine<input name="country" maxLength={100} className={field} /></label>
            <label className="text-sm font-semibold">Je suis
              <select name="profile_type" className={field}><option>Étudiant(e)</option><option>Stagiaire / jeune travailleur</option><option>Parent</option><option>Université partenaire</option></select>
            </label>
            <label className="text-sm font-semibold">Pack souhaité
              <select name="pack" className={field}><option>Je ne sais pas encore</option><option>Essentiel — 250 $</option><option>Confort — 350 $</option><option>Premium — 500 $</option></select>
            </label>
            <label className="text-sm font-semibold">Arrivée prévue<input name="arrival" type="month" className={field} /></label>
            <label className="text-sm font-semibold md:col-span-2">Votre projet<textarea name="message" rows={4} maxLength={2000} className={field} /></label>
            <button disabled={busy} className="rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground disabled:opacity-60 md:col-span-2">Envoyer ma demande</button>
          </form>
        )}
      </section>
    </>
  );
}
