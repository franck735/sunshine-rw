import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { LocalPublicAccount } from "@/lib/local-platform";

export function useAuth() {
  const [user, setUser] = useState<LocalPublicAccount | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) { if (active) setUser(null); return; }
        const [{ data: profile }, { data: roles }] = await Promise.all([
          supabase.from("profiles").select("full_name,country,created_at").eq("id", authUser.id).maybeSingle(),
          supabase.from("user_roles").select("role").eq("user_id", authUser.id),
        ]);
        const roleRows = (roles ?? []) as Array<{ role: string }>;
        const role = roleRows.some((item) => item.role === "super_admin") ? "super_admin" : roleRows.some((item) => item.role === "admin") ? "admin" : "student";
        if (!active) return;
        setUser({ id: authUser.id, email: authUser.email ?? "", full_name: profile?.full_name ?? "", country: profile?.country ?? null, profile: null, role, created_at: profile?.created_at ?? authUser.created_at, account_consent_at: null });
        setIsAdmin(role !== "student"); setIsSuperAdmin(role === "super_admin");
      } catch (error) { console.error("Supabase session could not be loaded", error); if (active) setUser(null); }
      finally { if (active) setReady(true); }
    };
    void load();
    const { data: listener } = supabase.auth.onAuthStateChange(() => { void load(); });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  return { user, isAdmin, isSuperAdmin, ready };
}
