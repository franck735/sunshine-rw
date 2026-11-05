import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Download, Menu, Moon, Sun, X } from "lucide-react";
import { BRAND } from "@/lib/data";
import { useAuth } from "@/hooks/use-auth";
import { localPlatform } from "@/lib/local-platform";
import { usePreferences, type Language } from "@/lib/preferences";

const nav = [
  { to: "/about", label: "À propos" },
  { to: "/universites", label: "Universités" },
  { to: "/logement", label: "Logement" },
  { to: "/services", label: "Services & packs" },
  { to: "/decouverte", label: "Découverte" },
] as const;

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

function InstallAppButton({
  mobile = false,
  onInstalled,
}: {
  mobile?: boolean;
  onInstalled?: () => void;
}) {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    setIos(/iPad|iPhone|iPod/.test(ua) && !("MSStream" in window));
    setInstalled(
      window.matchMedia("(display-mode: standalone)").matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone),
    );
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      onInstalled?.();
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    if ("serviceWorker" in navigator)
      void navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, [onInstalled]);

  if (installed) return null;
  async function install() {
    if (installPrompt) {
      await installPrompt.prompt();
      setInstallPrompt(null);
    } else {
      setHelpOpen(true);
    }
  }
  return (
    <>
      <button
        type="button"
        onClick={() => {
          void install();
        }}
        className={
          mobile
            ? "inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            : "inline-flex items-center gap-2 rounded-full border border-primary/30 px-3 py-2 text-xs font-semibold text-primary hover:bg-secondary"
        }
      >
        <Download className="h-4 w-4" /> Installer
      </button>
      {helpOpen && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-5"
          onClick={() => setHelpOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            className="w-full max-w-sm rounded-2xl bg-card p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="install-title" className="text-xl font-semibold">
              Installer Sunrise
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              {ios
                ? "Sur iPhone ou iPad : touchez Partager dans Safari, puis « Sur l’écran d’accueil » et Ajouter. L’icône Sunrise apparaîtra sur votre écran."
                : "Dans le menu de votre navigateur, choisissez « Installer Sunrise » ou « Installer cette application ». Vous pourrez ensuite l’ouvrir depuis le bureau."}
            </p>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="mt-5 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { language, setLanguage, dark, setDark, t } = usePreferences();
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
    <header className="site-header sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
        <Link to="/" className="site-brand flex items-center gap-2">
          <img
            src="/sunrise.svg"
            alt=""
            aria-hidden="true"
            className="h-8 w-8 shrink-0 object-contain"
          />
          <span className="font-display text-xl font-semibold">{BRAND}</span>
        </Link>
        <nav className="site-nav hidden items-center gap-5 md:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {t(n.label)}
            </Link>
          ))}
        </nav>
        <div className="site-actions hidden items-center gap-3 md:flex">
          <InstallAppButton />
          {user ? (
            <>
              <Link
                to={isAdmin ? "/admin" : "/espace"}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                {isSuperAdmin ? "Super admin" : isAdmin ? "Administration" : "Mon espace"}
              </Link>
              <button
                onClick={signOut}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                {t("Connexion")}
              </Link>
              <Link
                to="/contact"
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                {t("Commencer")}
              </Link>
            </>
          )}
        </div>
        <div className="site-preferences hidden items-center gap-2 md:flex">
          <label className="sr-only" htmlFor="site-language">
            {t("Langue")}
          </label>
          <select
            id="site-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold"
            aria-label={t("Langue")}
          >
            <option value="fr">FR</option>
            <option value="en">EN</option>
            <option value="sw">SW</option>
            <option value="zh">中文</option>
            <option value="ar">عر</option>
          </select>
          <button
            type="button"
            onClick={() => setDark(!dark)}
            aria-label={t(dark ? "Mode clair" : "Mode sombre")}
            title={t(dark ? "Mode clair" : "Mode sombre")}
            className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-foreground hover:bg-secondary"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="site-mobile-menu border-t border-border px-5 py-4 md:hidden">
          <div className="mb-3">
            <InstallAppButton mobile />
          </div>
          <div className="mb-3 flex items-center gap-3">
            <label htmlFor="mobile-language" className="text-sm font-semibold">
              {t("Langue")}
            </label>
            <select
              id="mobile-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="sw">Kiswahili</option>
              <option value="zh">中文</option>
              <option value="ar">العربية</option>
            </select>
            <button
              type="button"
              onClick={() => setDark(!dark)}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {t(dark ? "Mode clair" : "Mode sombre")}
            </button>
          </div>
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block py-2 font-medium"
            >
              {t(n.label)}
            </Link>
          ))}
          {user ? (
            <>
              <Link
                to={isAdmin ? "/admin" : "/espace"}
                onClick={() => setOpen(false)}
                className="block py-2 font-medium"
              >
                {isSuperAdmin
                  ? "Espace super administrateur"
                  : isAdmin
                    ? "Espace administration"
                    : "Mon espace"}
              </Link>
              <button onClick={signOut} className="block py-2 font-medium">
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link to="/auth" onClick={() => setOpen(false)} className="block py-2 font-medium">
                {t("Connexion")}
              </Link>
              <Link to="/contact" onClick={() => setOpen(false)} className="block py-2 font-medium">
                {t("Commencer")}
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { t } = usePreferences();
  return (
    <footer className="site-footer bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src="/sunrise.svg"
              alt=""
              aria-hidden="true"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <p className="font-display text-3xl">{BRAND}</p>
          </div>
          <p className="mt-3 max-w-sm text-sm opacity-70">
            Le guichet unique des étudiants internationaux à Kigali : de l'admission à
            l'installation, puis la découverte du Rwanda.
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="eyebrow opacity-60">{t("Plateforme")}</p>
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="block opacity-80 hover:opacity-100">
              {t(n.label)}
            </Link>
          ))}
        </div>
        <div className="space-y-2 text-sm">
          <p className="eyebrow opacity-60">{t("Contact")}</p>
          <p className="opacity-80">Kigali, Rwanda</p>
          <a href="tel:+250799909655" className="block opacity-80 hover:opacity-100">
            +250 799 909 655
          </a>
          <a
            href="mailto:francknyengele735@gmail.com"
            className="block break-all opacity-80 hover:opacity-100"
          >
            francknyengele735@gmail.com
          </a>
          <Link to="/contact" className="block opacity-80 hover:opacity-100">
            {t("Nous écrire")}
          </Link>
        </div>
      </div>
      <div className="border-t border-ink-foreground/10 py-6 text-center text-xs opacity-60">
        Nous préparons et suivons vos dossiers ; la décision finale appartient toujours aux
        autorités et aux universités.
      </div>
    </footer>
  );
}

export function PageHero({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  const { t } = usePreferences();
  return (
    <section className="border-b border-border bg-secondary/50">
      <div className="mx-auto max-w-7xl px-5 py-16 md:py-24">
        <p className="eyebrow text-primary">{t(eyebrow)}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-medium md:text-6xl">{t(title)}</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{t(text)}</p>
      </div>
    </section>
  );
}
