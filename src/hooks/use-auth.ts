import { useEffect, useState } from "react";
import { localPlatform, type LocalPublicAccount } from "@/lib/local-platform";

export function useAuth() {
  const [user, setUser] = useState<LocalPublicAccount | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!active) return;
      let u: LocalPublicAccount | null = null;
      try { u = await localPlatform.getCurrentAccount(); }
      catch (error) { console.error("Local session could not be loaded", error); }
      setUser(u);
      if (active) { setIsAdmin(u?.role === "admin" || u?.role === "super_admin"); setIsSuperAdmin(u?.role === "super_admin"); }
      if (active) setReady(true);
    };
    void load();
    const changed = () => { void load(); };
    window.addEventListener(localPlatform.authEvent, changed);
    window.addEventListener("storage", changed);
    return () => {
      active = false;
      window.removeEventListener(localPlatform.authEvent, changed);
      window.removeEventListener("storage", changed);
    };
  }, []);

  return { user, isAdmin, isSuperAdmin, ready };
}
