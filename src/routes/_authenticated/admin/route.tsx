import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { checkAdminAccess } from "@/lib/account.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const access = await checkAdminAccess();
    if (!access.isAdmin) throw redirect({ to: "/admin/login" });
  },
  component: () => <Outlet />,
});
