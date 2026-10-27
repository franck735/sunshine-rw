import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import "@lovable.dev/cloud-auth-js/styles.css";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Connexion — Murakaza" },
      { name: "description", content: "Connectez-vous à votre espace étudiant Murakaza pour suivre vos dossiers." },
      { property: "og:title", content: "Connexion — Murakaza" },
      { property: "og:description", content: "Votre espace étudiant pour suivre admission, visa et logement." },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email("Email invalide").max(255),
  password: z.string().min(8, "8 caractères minimum").max(72),
  name: z.string().trim().max(100).optional(),
});
const field = "mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal";

function AuthPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const navigate = useNavigate();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const parsed = schema.safeParse({ email: f.get("email"), password: f.get("password"), name: f.get("name") || undefined });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Erreur"); return; }
    setBusy(true);
    const { email, password, name } = parsed.data;
    if (mode === "up") {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/espace", data: { full_name: name } } });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      setSentTo(email);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { toast.error("Email ou mot de passe incorrect"); return; }
      navigate({ to: "/espace" });
    }
  }

  async function social(p: "google" | "lovable") {
    const r = await lovable.auth.signInWithOAuth(p, { redirect_uri: window.location.origin + "/auth" });
    if (r.error) { toast.error("Connexion impossible"); return; }
    if (r.redirected) return;
    navigate({ to: "/espace" });
  }

  return (
    <section className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-4xl font-medium">{mode === "in" ? "Bon retour." : "Créer mon espace."}</h1>
      <p className="mt-2 text-muted-foreground">Suivez vos dossiers d'admission, de visa et de logement.</p>
      {sentTo ? (
        <div className="mt-8 rounded-2xl bg-secondary p-6">Un lien de confirmation a été envoyé à <b>{sentTo}</b>. Cliquez dessus pour activer votre compte.</div>
      ) : (
        <div className="mt-8 space-y-4 rounded-3xl border border-border bg-card p-7">
          <button type="button" onClick={() => social("google")} className="w-full rounded-full border border-border py-3 font-semibold hover:bg-secondary">Continuer avec Google</button>
          <button type="button" className="lovable-auth-button" onClick={() => social("lovable")}>Continue with Lovable</button>
          <div className="text-center text-xs text-muted-foreground">ou par email</div>
          <form onSubmit={submit} className="space-y-4">
            {mode === "up" && <label className="block text-sm font-semibold">Nom complet<input name="name" className={field} /></label>}
            <label className="block text-sm font-semibold">Email<input name="email" type="email" required className={field} /></label>
            <label className="block text-sm font-semibold">Mot de passe<input name="password" type="password" required className={field} /></label>
            <button disabled={busy} className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-60">
              {mode === "in" ? "Se connecter" : "Créer mon compte"}
            </button>
          </form>
          <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="w-full text-sm text-primary">
            {mode === "in" ? "Pas encore de compte ? Inscrivez-vous" : "Déjà inscrit ? Connectez-vous"}
          </button>
        </div>
      )}
    </section>
  );
}
