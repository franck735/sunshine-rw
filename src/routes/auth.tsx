import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { localPlatform } from "@/lib/local-platform";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Connexion — Sunrise Ltd" }, { name: "description", content: "Connectez-vous à votre espace Sunrise Ltd." }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

const schema = z.object({ email: z.string().trim().email("Email invalide").max(255), password: z.string().min(8, "8 caractères minimum").max(72), name: z.string().trim().max(100).optional() });
const field = "mt-2 w-full rounded-lg border border-input bg-background px-3 py-2.5 font-normal";

function AuthPage() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const parsed = schema.safeParse({ email: f.get("email"), password: f.get("password"), name: f.get("name") || undefined });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Erreur"); return; }
    setBusy(true);
    try {
      const { email, password, name } = parsed.data;
      const account = mode === "up"
        ? await localPlatform.signUp(email, password, name ?? "")
        : await localPlatform.signIn(email, password);
      await navigate({ to: account.role === "student" ? "/espace" : "/admin" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Connexion impossible");
    } finally { setBusy(false); }
  }

  return <section className="mx-auto max-w-md px-5 py-16">
    <p className="eyebrow text-primary">Espace sécurisé</p>
    <h1 className="mt-2 text-4xl font-medium">{mode === "in" ? "Bon retour." : "Créer mon espace."}</h1>
    <p className="mt-2 text-muted-foreground">Suivez vos démarches et votre installation à Kigali.</p>
    <div className="mt-8 rounded-3xl border border-border bg-card p-7">
      <div className="mb-5 rounded-xl bg-secondary p-4 text-xs leading-relaxed text-secondary-foreground">Mode local : vos comptes et vos données restent dans le stockage de ce navigateur.</div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "up" && <label className="block text-sm font-semibold">Nom complet<input name="name" className={field} maxLength={100} /></label>}
        <label className="block text-sm font-semibold">Email<input name="email" type="email" required className={field} /></label>
        <label className="block text-sm font-semibold">Mot de passe<input name="password" type="password" required minLength={8} maxLength={72} className={field} /></label>
        <button disabled={busy} className="w-full rounded-full bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-60">{busy ? "Veuillez patienter…" : mode === "in" ? "Se connecter" : "Créer mon compte"}</button>
      </form>
      <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="mt-4 w-full text-sm text-primary">{mode === "in" ? "Pas encore de compte ? Inscrivez-vous" : "Déjà inscrit ? Connectez-vous"}</button>
    </div>
  </section>;
}
