import { useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { useOrganizationContext } from "../organization/OrganizationProvider";
import { useOrganizationMembers } from "../features/organizations";
import {
  useAddProjectMember,
  useChangeProjectMemberRole,
  useChangeProjectProgress,
  useChangeProjectStatus,
  useDeleteProject,
  useProject,
  useProjectMembers,
  useRemoveProjectMember,
  useUpdateProject,
} from "../features/projects";
import { canCreateTask, canManageProjects } from "../lib/access";
import { projectRoleMeta, projectStatusMeta, projectStatusOptions } from "../lib/labels";
import { projectUpdateSchema, type ProjectUpdateValues } from "../lib/schemas";
import { ProjectRole, ProjectStatus } from "../types/api";
import { faNum, formatDate, fullName, percent } from "../lib/utils";
import { getErrorMessage } from "../lib/api";
import { runAction, toastSuccess } from "../lib/feedback";
import { usePageTitle } from "../hooks/usePageTitle";
import { PageHeader } from "../components/ui/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/Tabs";
import { Button } from "../components/ui/Button";
import { Field, Input, Textarea } from "../components/ui/Field";
import { Select } from "../components/ui/Select";
import { MetaBadge } from "../components/ui/MetaBadge";
import { ProgressRing } from "../components/ui/Progress";
import { Avatar } from "../components/ui/Badge";
import { ConfirmDialog } from "../components/ui/Dialog";
import { InlineAlert } from "../components/ui/InlineAlert";
import { ErrorState, ListSkeleton, PageSkeleton } from "../components/ui/States";
import { TaskBoard } from "../components/tasks/TaskBoard";
import { TaskCreateDialog } from "../components/tasks/TaskCreateDialog";
import { TaskDrawer } from "../components/tasks/TaskDrawer";

export function ProjectPage() {
  const { projectId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const workspace = useOrganizationContext();
  const projectQuery = useProject(projectId);
  const membersQuery = useProjectMembers(projectId);
  const [createOpen, setCreateOpen] = useState(false);
  const { user } = useAuth();
  const project = projectQuery.data;
  const org = workspace.organizations.find((item) => item.id === project?.orgId);
  const myMembership = membersQuery.data?.find((member) => member.userId === user?.id);
  usePageTitle(project?.projName ?? "پروژه");

  if (projectQuery.isLoading) return <PageSkeleton />;
  if (projectQuery.isError || !project) {
    return <ErrorState error={projectQuery.error} onRetry={() => void projectQuery.refetch()} />;
  }

  const canManage = canManageProjects(org?.myRole);
  const canAddTask = canCreateTask(org?.myRole, myMembership?.role);
  const taskId = params.get("task") ?? undefined;
  const requestedTab = params.get("tab");
  const tab =
    requestedTab === "members"
      ? "members"
      : requestedTab === "settings" && canManage
        ? "settings"
        : "board";

  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[{ label: "پروژه‌ها", to: "/projects" }, { label: project.projName }]}
        eyebrow={org?.orgName ?? "پروژه"}
        title={project.projName}
        description={project.projDescription}
        actions={
          canAddTask ? (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" aria-hidden />
              تسک جدید
            </Button>
          ) : null
        }
      />

      <div className="hero-panel panel flex flex-wrap items-center gap-5 p-5">
        <ProgressRing value={project.projProgress} size={64} stroke={5}>
          {faNum(percent(project.projProgress))}
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <MetaBadge meta={projectStatusMeta[project.projStatus]} />
            <span className="chip">{project.isActive ? "فعال" : "غیرفعال"}</span>
            <span className="chip">شروع {formatDate(project.projStartAt)}</span>
          </div>
          <p className="mt-2 text-[12.5px] text-muted">
            سقف {faNum(project.projMaxUsers)} عضو و {faNum(project.projMaxTasks)} تسک باز
          </p>
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(next) => {
          const nextParams = new URLSearchParams(params);
          if (next === "board") nextParams.delete("tab");
          else nextParams.set("tab", next);
          setParams(nextParams, { replace: true });
        }}
      >
        <TabsList className="border-b border-line/80">
          <TabsTrigger value="board">بورد</TabsTrigger>
          <TabsTrigger value="members" count={membersQuery.data?.length}>اعضا</TabsTrigger>
          {canManage ? <TabsTrigger value="settings">تنظیمات</TabsTrigger> : null}
        </TabsList>
        <TabsContent value="board">
          <TaskBoard projectId={project.id} onOpen={(id) => {
            const next = new URLSearchParams(params);
            next.set("task", id);
            setParams(next);
          }} />
        </TabsContent>
        <TabsContent value="members">
          <ProjectMembers
            projectId={project.id}
            orgId={project.orgId}
            canManage={canManage}
            members={membersQuery.data ?? []}
            loading={membersQuery.isLoading}
            error={membersQuery.error}
            onRetry={() => void membersQuery.refetch()}
          />
        </TabsContent>
        {canManage ? (
          <TabsContent value="settings">
            <ProjectSettings
              projectId={project.id}
              status={project.projStatus}
              progress={project.projProgress}
              initial={{ projName: project.projName, projDescription: project.projDescription }}
              onDeleted={() => navigate("/projects")}
            />
          </TabsContent>
        ) : null}
      </Tabs>

      <TaskCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        projectId={project.id}
        members={membersQuery.data ?? []}
      />
      <TaskDrawer
        taskId={taskId}
        open={Boolean(taskId)}
        onOpenChange={(next) => {
          if (next) return;
          const cleared = new URLSearchParams(params);
          cleared.delete("task");
          setParams(cleared);
        }}
      />
    </div>
  );
}

function ProjectMembers({
  projectId,
  orgId,
  canManage,
  members,
  loading,
  error,
  onRetry,
}: {
  projectId: string;
  orgId: string;
  canManage: boolean;
  members: { userId: string; firstName: string; lastName: string; email: string; role: ProjectRole }[];
  loading: boolean;
  error: unknown;
  onRetry: () => void;
}) {
  const orgMembers = useOrganizationMembers(canManage ? orgId : undefined);
  const addMember = useAddProjectMember(projectId);
  const removeMember = useRemoveProjectMember(projectId);
  const changeRole = useChangeProjectMemberRole(projectId);
  const [userId, setUserId] = useState("");
  const candidates = useMemo(
    () => (orgMembers.data ?? []).filter((member) => !members.some((existing) => existing.userId === member.userId)),
    [orgMembers.data, members],
  );

  if (loading) return <ListSkeleton rows={4} />;
  if (error) return <ErrorState error={error} onRetry={onRetry} />;

  return (
    <div className="space-y-4">
      {canManage ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="min-w-0 flex-1">
            <Select
              value={userId || undefined}
              onValueChange={setUserId}
              placeholder="عضو سازمان را انتخاب کنید"
              options={candidates.map((member) => ({ value: member.userId, label: fullName(member) }))}
            />
          </div>
          <Button
            type="button"
            disabled={!userId}
            loading={addMember.isPending}
            onClick={() =>
              void runAction(() => addMember.mutateAsync(userId), "به پروژه اضافه شد").then((ok) => {
                if (ok) setUserId("");
              })
            }
          >
            افزودن
          </Button>
        </div>
      ) : null}
      <ul className="space-y-2">
        {members.map((member) => (
          <li key={member.userId} className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <Avatar firstName={member.firstName} lastName={member.lastName} seed={member.userId} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-medium">{fullName(member)}</p>
              <p className="truncate text-[11.5px] text-faint" dir="ltr">{member.email}</p>
            </div>
            <MetaBadge meta={projectRoleMeta[member.role]} />
            {canManage && member.role !== ProjectRole.Creator ? (
              <div className="flex flex-wrap gap-2">
                {member.role === ProjectRole.Member ? (
                  <Button type="button" size="sm" variant="secondary" loading={changeRole.isPending && changeRole.variables?.userId === member.userId} onClick={() => void runAction(() => changeRole.mutateAsync({ userId: member.userId, role: "admin" }), "ادمین پروژه شد")}>ادمین</Button>
                ) : (
                  <Button type="button" size="sm" variant="secondary" loading={changeRole.isPending && changeRole.variables?.userId === member.userId} onClick={() => void runAction(() => changeRole.mutateAsync({ userId: member.userId, role: "member" }), "عضو عادی شد")}>عضو</Button>
                )}
                <Button type="button" size="sm" variant="danger" loading={removeMember.isPending && removeMember.variables === member.userId} onClick={() => void runAction(() => removeMember.mutateAsync(member.userId), "از پروژه حذف شد")}>حذف</Button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectSettings({
  projectId,
  status,
  progress,
  initial,
  onDeleted,
}: {
  projectId: string;
  status: ProjectStatus;
  progress: number;
  initial: ProjectUpdateValues;
  onDeleted: () => void;
}) {
  const update = useUpdateProject(projectId);
  const changeProgress = useChangeProjectProgress(projectId);
  const changeStatus = useChangeProjectStatus(projectId);
  const remove = useDeleteProject(projectId);
  const [formError, setFormError] = useState<string | null>(null);
  const [progressDraft, setProgressDraft] = useState<string | null>(null);
  const nextProgress = progressDraft ?? String(progress || 1);
  const [nextStatus, setNextStatus] = useState<string>("");
  const [statusOpen, setStatusOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const form = useForm<ProjectUpdateValues>({
    resolver: zodResolver(projectUpdateSchema),
    values: initial,
  });

  const transitions = status === ProjectStatus.InProgress
    ? [ProjectStatus.Adjournment, ProjectStatus.Cancel, ProjectStatus.Finished]
    : status === ProjectStatus.Adjournment
      ? [ProjectStatus.InProgress, ProjectStatus.Cancel, ProjectStatus.Finished]
      : [];
  const closed = status === ProjectStatus.Cancel || status === ProjectStatus.Finished;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form
        className="panel space-y-4 p-5"
        noValidate
        onSubmit={form.handleSubmit(async (values) => {
          setFormError(null);
          try {
            await update.mutateAsync(values);
            toastSuccess("پروژه ذخیره شد");
          } catch (error) {
            setFormError(getErrorMessage(error));
          }
        })}
      >
        <Field label="نام" htmlFor="edit-proj-name" required error={form.formState.errors.projName?.message}>
          <Input id="edit-proj-name" maxLength={50} {...form.register("projName")} />
        </Field>
        <Field label="توضیح" htmlFor="edit-proj-description" required error={form.formState.errors.projDescription?.message}>
          <Textarea id="edit-proj-description" maxLength={300} {...form.register("projDescription")} />
        </Field>
        {formError ? <InlineAlert>{formError}</InlineAlert> : null}
        <Button type="submit" loading={update.isPending}>ذخیره</Button>
      </form>

      <div className="space-y-4">
        <div className="panel space-y-3 p-5">
          <Field label="پیشرفت پروژه" htmlFor="proj-progress" hint="عدد بین ۱ تا ۱۰۰">
            <Input id="proj-progress" type="number" min={1} max={100} value={nextProgress} onChange={(event) => setProgressDraft(event.target.value)} />
          </Field>
          <Button
            type="button"
            variant="secondary"
            loading={changeProgress.isPending}
            onClick={() => {
              const value = Number(nextProgress);
              if (!Number.isInteger(value) || value < 1 || value > 100) return;
              void runAction(() => changeProgress.mutateAsync(value), "پیشرفت پروژه ثبت شد").then((ok) => {
                if (ok) setProgressDraft(null);
              });
            }}
          >
            ثبت پیشرفت
          </Button>
        </div>

        {transitions.length > 0 ? (
          <div className="panel space-y-3 p-5">
            <p className="text-[12.5px] leading-6 text-muted">
              تا وقتی تسک باز یا فعال در پروژه باشد، وضعیت عوض نمی‌شود. این کار رمز شما را می‌خواهد.
            </p>
            <Select
              value={nextStatus || undefined}
              onValueChange={setNextStatus}
              placeholder="وضعیت بعدی"
              options={transitions.map((item) => ({
                value: String(item),
                label: projectStatusOptions.find((option) => option.value === item)?.label ?? String(item),
              }))}
            />
            <Button type="button" disabled={!nextStatus} onClick={() => setStatusOpen(true)}>تغییر وضعیت</Button>
          </div>
        ) : (
          <InlineAlert tone="info">این پروژه بسته شده و وضعیتش دیگر عوض نمی‌شود.</InlineAlert>
        )}

        <div className="panel border-danger/25 p-5">
          <h3 className="text-[14px] font-medium text-danger">حذف پروژه</h3>
          <p className="mt-1 text-[12.5px] leading-6 text-muted">فقط بعد از اتمام یا لغو، و وقتی تسک فعالی نمانده باشد.</p>
          <Button type="button" className="mt-3" variant="danger" disabled={!closed} onClick={() => setDeleteOpen(true)}>حذف</Button>
        </div>
      </div>

      <ConfirmDialog
        open={statusOpen}
        onOpenChange={setStatusOpen}
        title="تغییر وضعیت پروژه"
        description="رمز حساب شما برای این تغییر بررسی می‌شود."
        requirePassword
        loading={changeStatus.isPending}
        onConfirm={async (password) => {
          await changeStatus.mutateAsync({
            projectStatus: Number(nextStatus) as ProjectStatus,
            userPassword: password,
          });
          toastSuccess("وضعیت پروژه تغییر کرد");
          setStatusOpen(false);
          setNextStatus("");
        }}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف پروژه"
        description="پروژه و تسک‌هایش از فهرست حذف می‌شوند."
        confirmLabel="حذف پروژه"
        destructive
        requirePassword
        passwordLabel="رمز عبور شما"
        loading={remove.isPending}
        onConfirm={async (password) => {
          await remove.mutateAsync(password);
          toastSuccess("پروژه حذف شد");
          setDeleteOpen(false);
          onDeleted();
        }}
      />
    </div>
  );
}
