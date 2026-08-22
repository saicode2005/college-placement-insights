import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useCompany } from "@/context/CompanyContext";

export const Route = createFileRoute("/company")({
  component: AppLayout,
});

function AppLayout() {
  const { selected, hydrated } = useCompany();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (hydrated && !selected) navigate({ to: "/" });
  }, [hydrated, selected, navigate]);

  const page = pathname.endsWith("/skills") ? "Skill Intelligence" : "Company Intelligence";

  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="flex min-h-screen w-full flex-col bg-card">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-card px-3">
          <SidebarTrigger className="md:hidden" />
          <nav aria-label="Breadcrumb" className="truncate text-xs text-muted-foreground">
            <span>Companies</span>
            <span className="px-1.5">/</span>
            <span className="font-medium text-foreground">
              {selected?.companyName ?? "Company"}
            </span>
            <span className="px-1.5">/</span>
            <span>{page}</span>
          </nav>
        </header>
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </SidebarProvider>
  );
}
