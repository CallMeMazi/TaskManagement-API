import { lazy, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { useOrganizationContext } from "../organization/OrganizationProvider";
import { useDashboard } from "../features/dashboard";
import { usePageTitle } from "../hooks/usePageTitle";
import { EmptyState, ErrorState, PageSkeleton } from "../components/ui/States";
import { Button } from "../components/ui/Button";

const DashboardView = lazy(() => import("../components/dashboard/DashboardView"));

export function DashboardPage() {
  usePageTitle("داشبورد");
  const { user } = useAuth();
  const navigate = useNavigate();
  const workspace = useOrganizationContext();
  const dashboard = useDashboard(workspace.activeOrgId ?? undefined);

  if (workspace.isLoading) return <PageSkeleton />;
  if (workspace.isError) return <ErrorState error={workspace.error} onRetry={() => workspace.refetch()} />;

  if (!workspace.activeOrg) {
    return (
      <div className="hero-panel panel">
        <EmptyState
          icon={FolderKanban}
          title="هنوز سازمانی ندارید"
          description="برای دیدن داشبورد، اول یک سازمان بسازید یا دعوت یک سازمان را بپذیرید."
          action={<Button onClick={() => navigate("/organizations")}>ساخت سازمان</Button>}
        />
      </div>
    );
  }

  if (dashboard.isLoading) return <PageSkeleton />;
  if (dashboard.isError || !dashboard.data) {
    return <ErrorState error={dashboard.error} onRetry={() => void dashboard.refetch()} />;
  }

  return (
    <Suspense fallback={<PageSkeleton />}>
      <DashboardView
        data={dashboard.data}
        orgName={workspace.activeOrg.orgName}
        firstName={user?.firstName ?? ""}
      />
    </Suspense>
  );
}
