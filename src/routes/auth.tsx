import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { ArrowRight, LockKeyhole, MapPin, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Connexion — Sunrise Ltd" }, { name: "description", content: "Connectez-vous à votre espace Sunrise Ltd." }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

const schema = z.object({ email: z.string().trim().email("Email invalide").max(255), password: z.string().min(8, "8 caractères minimum").max(72), name: z.string().trim().max(100).optional(), consent: z.boolean() });
const field = "mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal";

function AuthPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);
  const navigate = useNavigate();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const parsed = schema.safeParse({ email: f.get("email"), password: f.get("password"), name: f.get("name") || undefined, consent: f.get("consent") === "on" });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Erreur"); return; }
    if (mode === "up" && (!parsed.data.name || parsed.data.name.length < 2 || !parsed.data.consent)) { toast.error("Saisissez votre nom et autorisez l’utilisation de vos données avant de créer le compte."); return; }
    setBusy(true);
    try {
      const { email, password, name } = parsed.data;
      if (mode === "up") {
        if (!parsed.data.consent) throw new Error("Votre consentement est nécessaire pour créer un compte.");
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name?.trim(), account_consent_at: new Date().toISOString() } } });
        if (error) throw error;
        if (!data.session) { toast.success("Compte créé. Vérifiez votre boîte mail pour confirmer l’adresse avant de vous connecter."); setMode("in"); return; }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      const { data: { user } } = await supabase.auth.getUser();
      const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user?.id ?? "").eq("role", "admin").maybeSingle();
      await navigate({ to: role ? "/admin" : "/espace" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Connexion impossible");
    } finally { setBusy(false); }
  }

  return <section className="auth-page mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-[1fr_0.9fr] md:items-center md:py-20">
    <div className="auth-story relative overflow-hidden rounded-[2rem] bg-ink p-8 text-ink-foreground md:min-h-[620px] md:p-12">
      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-center gap-3"><img src="/sunrise.svg" alt="" className="h-10 w-10" /><span className="font-display text-xl">Sunrise Ltd</span></div>
        <p className="eyebrow mt-16 text-sun"><Sparkles className="mr-2 inline h-4 w-4" />Votre projet au Rwanda</p>
        <h1 className="mt-4 max-w-lg text-4xl font-medium leading-tight md:text-5xl">{mode === "in" ? "Votre parcours à Kigali, au même endroit." : "Un espace pour préparer votre arrivée."}</h1>
        <p className="mt-5 max-w-md text-base opacity-75">Retrouvez vos informations de profil, votre pack et les étapes de préparation de votre dossier.</p>
        <div className="mt-10 space-y-4 text-sm">
          <p className="flex items-center gap-3"><MapPin className="h-5 w-5 text-sun" /> Orientation, démarches et installation à Kigali</p>
          <p className="flex items-center gap-3"><LockKeyhole className="h-5 w-5 text-sun" /> Vos informations servent au suivi de votre dossier</p>
        </div>
        <div className="mt-auto pt-12 text-sm opacity-75">Besoin d’aide ? <a className="text-sun underline" href="mailto:francknyengele735@gmail.com">Écrivez-nous</a> · <a className="text-sun underline" href="tel:+250799909655">+250 799 909 655</a></div>
      </div>
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full border-[1px] border-sun/20" /><div className="pointer-events-none absolute -bottom-12 -right-4 h-52 w-52 rounded-full border-[1px] border-sun/20" />
    </div>
    <div className="py-2">
    <p className="eyebrow text-primary">{mode === "in" ? "Espace membre" : "Inscription"}</p>
    <h2 className="mt-2 text-4xl font-medium">{mode === "in" ? "Bon retour." : "Créer mon espace."}</h2>
    <p className="mt-2 text-muted-foreground">{mode === "in" ? "Connectez-vous pour reprendre votre parcours." : "Quelques informations suffisent pour commencer."}</p>
    <div className="mt-7 rounded-3xl border border-border bg-card p-7 shadow-soft">
      <div className="mb-5 flex gap-3 rounded-xl bg-secondary p-4 text-xs leading-relaxed text-secondary-foreground"><LockKeyhole className="h-4 w-4 shrink-0" />Connexion sécurisée par Supabase.</div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "up" && <><div className="rounded-xl border border-border bg-secondary/60 p-4 text-xs leading-relaxed"><p className="font-semibold">Vos données et leur utilisation</p><p className="mt-2">Sunrise utilise votre nom et votre email pour créer et gérer votre compte. Pour préparer votre accompagnement, vous pourrez ensuite fournir vos coordonnées, identité, passeport, motif de venue, plan de voyage et besoins selon le pack choisi. Ces informations servent au suivi de votre dossier et sont conservées de manière sécurisée dans Supabase. Leur accès est limité selon votre rôle et les règles de sécurité de la plateforme.</p></div><label className="flex items-start gap-3 text-sm"><input name="consent" type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 accent-primary"/><span>J’autorise Sunrise Ltd à utiliser mes données de compte et les informations que je fournirai pour préparer et traiter mon dossier selon le pack choisi.</span></label></>}
        <fieldset disabled={mode === "up" && !consent} className="space-y-4 disabled:opacity-50">
          {mode === "up" && <label className="block text-sm font-semibold">Nom complet<input name="name" required minLength={2} className={field} maxLength={100} /></label>}
          <label className="block text-sm font-semibold">Email<input name="email" type="email" required className={field} /></label>
          <label className="block text-sm font-semibold">Mot de passe<input name="password" type="password" required minLength={8} maxLength={72} className={field} /></label>
          <button disabled={busy} className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-60">{busy ? "Veuillez patienter…" : mode === "in" ? "Se connecter" : "Créer mon compte"}</button>
        </fieldset>
      </form>
      <button type="button" onClick={() => { setMode(mode === "in" ? "up" : "in"); setConsent(false); }} className="mt-5 w-full rounded-full border border-border px-4 py-3 text-sm font-semibold transition hover:bg-secondary">{mode === "in" ? <>Pas encore de compte ? Créer mon espace <ArrowRight className="ml-1 inline h-4 w-4" /></> : "Déjà inscrit ? Connectez-vous"}</button>
    </div></div>
  </section>;
}
