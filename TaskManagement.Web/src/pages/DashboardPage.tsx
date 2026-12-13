import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Clock3, FolderKanban, ListTodo } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { useOrganizationContext } from "../organization/OrganizationProvider";
import { useDashboard } from "../features/dashboard";
import { projectStatusMeta, taskPriorityMeta, taskStatusMeta } from "../lib/labels";
import {
  deadlineClass,
  describeDeadline,
  faNum,
  formatDate,
  formatRelativeTime,
  fullName,
  percent,
} from "../lib/utils";
import { usePageTitle } from "../hooks/usePageTitle";
import { PageHeader } from "../components/ui/PageHeader";
import { StatCard } from "../components/ui/StatCard";
import { Donut } from "../components/ui/Donut";
import { ProgressBar } from "../components/ui/Progress";
import { Avatar } from "../components/ui/Badge";
import { MetaBadge } from "../components/ui/MetaBadge";
import { EmptyState, ErrorState, PageSkeleton } from "../components/ui/States";
import { Button } from "../components/ui/Button";

function greeting(name: string) {
  const hour = new Date().getHours();
  const hello = hour < 12 ? "صبح بخیر" : hour < 18 ? "روز بخیر" : "عصر بخیر";
  return `${hello}، ${name}`;
}

export function DashboardPage() {
  usePageTitle("داشبورد");
  const { user } = useAuth();
  const navigate = useNavigate();
  const workspace = useOrganizationContext();
  const dashboard = useDashboard(workspace.activeOrgId ?? undefined);

  if (workspace.isLoading) return <PageSkeleton />;
  if (workspace.isError) return <ErrorState error={new Error("فهرست سازمان‌ها دریافت نشد.")} onRetry={() => workspace.refetch()} />;

  if (!workspace.activeOrg) {
    return (
      <div className="panel">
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

  const data = dashboard.data;
  const other = Math.max(0, data.totalTasks - data.inProgressTasks - data.finishedTasks - data.canceledTasks);
  const segments = [
    { label: "در حال انجام", value: data.inProgressTasks, color: "#5aa9ff" },
    { label: "تکمیل‌شده", value: data.finishedTasks, color: "#3ddc97" },
    { label: "لغوشده", value: data.canceledTasks, color: "#ff6b6b" },
    { label: "سایر", value: other, color: "#f5c453" },
  ].filter((segment) => segment.value > 0);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={workspace.activeOrg.orgName}
        title={greeting(user?.firstName ?? "")}
        description={`${formatDate(new Date())} · ${faNum(data.memberCount)} عضو · ${faNum(data.activeProjects)} پروژه فعال`}
        actions={<Button variant="secondary" onClick={() => navigate("/projects")}>پروژه‌ها</Button>}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ListTodo} label="کل تسک‌ها" value={faNum(data.totalTasks)} hint={`${faNum(data.totalProjects)} پروژه`} />
        <StatCard
          icon={Clock3}
          label="در حال انجام"
          value={faNum(data.inProgressTasks)}
          hint={`${faNum(data.myOpenTasks)} مورد روی شما`}
          tone="text-info"
          iconClass="border-info/25 bg-info/10"
          to="/tasks"
        />
        <StatCard
          icon={CheckCircle2}
          label="تکمیل‌شده"
          value={faNum(data.finishedTasks)}
          hint={`${faNum(data.finishedProjects)} پروژه پایان‌یافته`}
          tone="text-success"
          iconClass="border-success/25 bg-success/10"
        />
        <StatCard
          icon={AlertTriangle}
          label="عقب‌افتاده"
          value={faNum(data.overdueTasks)}
          hint="مهلت گذشته و هنوز باز"
          tone="text-danger"
          iconClass="border-danger/25 bg-danger/10"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.85fr)]">
        <div className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">مهلت‌های نزدیک</h2>
            <Link to="/tasks" className="text-[12px] text-muted transition hover:text-ink">
              تسک‌های من
            </Link>
          </div>
          {data.upcomingDeadlines.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-faint">مهلت نزدیکی در این سازمان نیست.</p>
          ) : (
            <ul className="divide-y divide-line/70">
              {data.upcomingDeadlines.map((item) => {
                const deadline = describeDeadline(item.taskDeadline);
                return (
                  <li key={item.id}>
                    <Link
                      to={`/projects/${item.projectId}?task=${item.id}`}
                      className="flex items-center gap-3 py-3 transition hover:text-ink"
                    >
                      <span className={`size-1.5 shrink-0 rounded-full ${taskPriorityMeta[item.priority].dot}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13.5px] font-medium text-ink">{item.taskName}</span>
                        <span className="block truncate text-[11.5px] text-faint">{item.projectName}</span>
                      </span>
                      <MetaBadge meta={taskStatusMeta[item.status]} />
                      <span className={`shrink-0 text-[12px] ${deadlineClass(deadline.tone)}`}>{deadline.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="panel flex flex-col items-center p-5">
          <h2 className="mb-4 self-start text-[15px] font-semibold">ترکیب وضعیت</h2>
          <Donut segments={segments.length > 0 ? segments : [{ label: "خالی", value: 0, color: "#2c3242" }]} />
          <ul className="mt-5 w-full space-y-2">
            {(segments.length > 0 ? segments : [{ label: "تسکی ثبت نشده", value: 0, color: "#2c3242" }]).map((segment) => (
              <li key={segment.label} className="flex items-center justify-between text-[12.5px]">
                <span className="flex items-center gap-2 text-muted">
                  <span className="size-2 rounded-full" style={{ background: segment.color }} />
                  {segment.label}
                </span>
                <span className="tabular-nums text-ink">{faNum(segment.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="panel p-5">
          <h2 className="mb-4 text-[15px] font-semibold">پروژه‌ها</h2>
          {data.projects.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-faint">پروژه‌ای در این سازمان نیست.</p>
          ) : (
            <ul className="space-y-4">
              {data.projects.map((project) => (
                <li key={project.id}>
                  <Link to={`/projects/${project.id}`} className="block rounded-xl transition hover:bg-raised/40">
                    <div className="mb-2 flex items-center justify-between gap-3 px-1">
                      <span className="truncate text-[13.5px] font-medium text-ink">{project.projName}</span>
                      <MetaBadge meta={projectStatusMeta[project.status]} />
                    </div>
                    <div className="px-1">
                      <ProgressBar value={project.projProgress} label={`پیشرفت ${project.projName}`} />
                      <p className="mt-1.5 text-[11px] text-faint">
                        {faNum(percent(project.projProgress))}٪ · {faNum(project.finishedTaskCount)} از {faNum(project.taskCount)} تسک
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">بار کاری اعضا</h2>
          </div>
          {data.workload.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-faint">هنوز تخصیصی ثبت نشده.</p>
          ) : (
            <ul className="space-y-4">
              {data.workload.map((person) => {
                const total = person.openTasks + person.finishedTasks;
                const share = total === 0 ? 0 : (person.openTasks / total) * 100;
                return (
                  <li key={person.userId} className="flex items-center gap-3">
                    <Avatar firstName={person.firstName} lastName={person.lastName} seed={person.userId} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="truncate text-[13px] text-ink">{fullName(person)}</span>
                        <span className="text-[11px] text-faint tabular-nums">
                          {faNum(person.openTasks)} باز
                        </span>
                      </div>
                      <ProgressBar value={share} tone="bg-info" label={`تسک‌های باز ${fullName(person)}`} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {data.recentTasks.length > 0 ? (
            <div className="mt-6 border-t border-line/80 pt-4">
              <h3 className="mb-3 text-[12px] font-medium text-faint">آخرین تغییرها</h3>
              <ul className="space-y-2.5">
                {data.recentTasks.slice(0, 4).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 text-[12.5px]">
                    <Link to={`/projects/${item.projectId}?task=${item.id}`} className="truncate text-muted hover:text-ink">
                      {item.taskName}
                    </Link>
                    <span className="shrink-0 text-faint">{formatRelativeTime(item.updatedAt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
