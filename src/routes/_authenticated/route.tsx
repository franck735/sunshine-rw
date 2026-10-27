import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { localPlatform } from "@/lib/local-platform";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const user = await localPlatform.getCurrentAccount();
    if (!user) throw redirect({ to: "/auth" });
  },
  component: () => <Outlet />,
});
