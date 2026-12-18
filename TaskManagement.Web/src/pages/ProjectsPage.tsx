import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FolderKanban, Plus } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { useOrganizationContext } from "../organization/OrganizationProvider";
import { useOrganizationMembers } from "../features/organizations";
import { useCreateProject, useProjects } from "../features/projects";
import { canManageProjects } from "../lib/access";
import { projectStatusMeta, projectStatusOptions } from "../lib/labels";
import { projectSchema, type ProjectValues } from "../lib/schemas";
import { ProjectStatus } from "../types/api";
import { cn, faNum, fullName, percent } from "../lib/utils";
import { getErrorMessage } from "../lib/api";
import { toastSuccess } from "../lib/feedback";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePageTitle } from "../hooks/usePageTitle";
import { PageHeader } from "../components/ui/PageHeader";
import { SearchField } from "../components/ui/SearchField";
import { Select } from "../components/ui/Select";
import { Button } from "../components/ui/Button";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "../components/ui/Dialog";
import { Field, Input, Textarea } from "../components/ui/Field";
import { MetaBadge } from "../components/ui/MetaBadge";
import { ProgressBar } from "../components/ui/Progress";
import { InlineAlert } from "../components/ui/InlineAlert";
import { EmptyState, ErrorState, ListSkeleton, PageSkeleton } from "../components/ui/States";
import { FadeItem, Stagger } from "../components/ui/Motion";

export function ProjectsPage() {
  usePageTitle("پروژه‌ها");
  const workspace = useOrganizationContext();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const debounced = useDebouncedValue(search);
  const org = workspace.activeOrg;
  const canCreate = canManageProjects(org?.myRole);
  const query = useProjects(
    org?.id,
    debounced,
    status === "all" ? undefined : (Number(status) as ProjectStatus),
  );
  const filtered = Boolean(debounced || status !== "all");

  if (workspace.isLoading) return <PageSkeleton />;
  if (workspace.isError) {
    return <ErrorState error={workspace.error} onRetry={() => workspace.refetch()} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={org?.orgName}
        title="پروژه‌ها"
        description="پروژه‌ها داخل سازمان فعال ساخته می‌شوند. ساخت پروژه برای مالک و ادمین سازمان است."
        actions={
          canCreate ? (
            <Button onClick={() => setOpen(true)} disabled={!org}>
              <Plus className="size-4" aria-hidden />
              پروژه جدید
            </Button>
          ) : null
        }
      />

      {!org ? (
        <div className="panel">
          <EmptyState icon={FolderKanban} title="سازمانی انتخاب نشده" description="اول یک سازمان بسازید یا از منو یکی را فعال کنید." />
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 lg:flex-row">
            <SearchField value={search} onChange={setSearch} placeholder="جست‌وجوی پروژه" />
            <div className="w-full lg:w-52">
              <Select
                value={status}
                onValueChange={setStatus}
                options={[{ value: "all", label: "همه وضعیت‌ها" }, ...projectStatusOptions.map((item) => ({ value: String(item.value), label: item.label }))]}
              />
            </div>
          </div>

          {query.isLoading ? (
            <ListSkeleton />
          ) : query.isError ? (
            <ErrorState error={query.error} onRetry={() => void query.refetch()} />
          ) : query.data && query.data.length > 0 ? (
            <Stagger className={cn("grid gap-4 lg:grid-cols-2", query.isPlaceholderData && query.isFetching && "opacity-60")}>
              {query.data.map((project) => (
                <FadeItem key={project.id}>
                <Link to={`/projects/${project.id}`} className="panel panel-interactive block p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="truncate text-[16px] font-semibold">{project.projName}</h2>
                    <MetaBadge meta={projectStatusMeta[project.projStatus]} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-muted">{project.projDescription}</p>
                  <div className="mt-4">
                    <ProgressBar value={project.projProgress} label={project.projName} />
                    <p className="mt-2 text-[11.5px] text-faint">
                      {faNum(percent(project.projProgress))}٪ · {faNum(project.openTaskCount)} باز · {faNum(project.finishedTaskCount)} تمام · {faNum(project.memberCount)} عضو
                    </p>
                  </div>
                </Link>
                </FadeItem>
              ))}
            </Stagger>
          ) : (
            <div className="panel">
              <EmptyState
                icon={FolderKanban}
                title={filtered ? "پروژه‌ای با این فیلتر نیست" : "پروژه‌ای نیست"}
                description={
                  filtered
                    ? "جست‌وجو یا وضعیت را عوض کنید."
                    : canCreate
                      ? "اولین پروژه این سازمان را بسازید."
                      : "وقتی مالک یا ادمین پروژه‌ای بسازد، اینجا می‌آید."
                }
                action={!filtered && canCreate ? <Button onClick={() => setOpen(true)}>ساخت پروژه</Button> : undefined}
              />
            </div>
          )}

          {canCreate ? <CreateProjectDialog orgId={org.id} open={open} onOpenChange={setOpen} /> : null}
        </>
      )}
    </div>
  );
}

function CreateProjectDialog({
  orgId,
  open,
  onOpenChange,
}: {
  orgId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user } = useAuth();
  const members = useOrganizationMembers(open ? orgId : undefined);
  const createProject = useCreateProject();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<ProjectValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: { projName: "", projDescription: "", maxUser: 8, maxTask: 20, userIds: [] },
  });
  const selected = form.watch("userIds");
  const others = useMemo(
    () => (members.data ?? []).filter((member) => member.userId !== user?.id),
    [members.data, user?.id],
  );

  function toggle(userId: string) {
    const next = selected.includes(userId) ? selected.filter((id) => id !== userId) : [...selected, userId];
    form.setValue("userIds", next, { shouldValidate: true });
  }

  async function onSubmit(values: ProjectValues) {
    setFormError(null);
    try {
      await createProject.mutateAsync({
        projName: values.projName,
        projDescription: values.projDescription,
        orgId,
        maxUser: values.maxUser,
        maxTask: values.maxTask,
        userIds: values.userIds,
      });
      toastSuccess("پروژه ساخته شد");
      form.reset();
      onOpenChange(false);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (form.formState.isSubmitting) return;
        onOpenChange(next);
        if (!next) {
          form.reset();
          setFormError(null);
        }
      }}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader
          title="پروژه جدید"
          description="شما به‌عنوان سازنده عضو می‌شوید. ظرفیت اعضا و سقف تسک‌های باز باید حداقل ۴ باشد."
        />
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <Field label="نام" htmlFor="proj-name" required error={form.formState.errors.projName?.message}>
            <Input id="proj-name" maxLength={50} {...form.register("projName")} />
          </Field>
          <Field label="توضیح" htmlFor="proj-description" required error={form.formState.errors.projDescription?.message}>
            <Textarea id="proj-description" maxLength={300} {...form.register("projDescription")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ظرفیت اعضا" htmlFor="proj-users" required error={form.formState.errors.maxUser?.message}>
              <Input id="proj-users" type="number" min={4} max={50} {...form.register("maxUser", { valueAsNumber: true })} />
            </Field>
            <Field label="سقف تسک باز" htmlFor="proj-tasks" required error={form.formState.errors.maxTask?.message}>
              <Input id="proj-tasks" type="number" min={4} max={100} {...form.register("maxTask", { valueAsNumber: true })} />
            </Field>
          </div>
          <Field label="اعضای دیگر" error={form.formState.errors.userIds?.message} hint="اختیاری. خودتان جداگانه اضافه می‌شوید.">
            <ul className="max-h-40 space-y-1.5 overflow-y-auto">
              {others.map((member) => (
                <li key={member.userId}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-3 py-2">
                    <input
                      type="checkbox"
                      className="size-4 accent-brand"
                      checked={selected.includes(member.userId)}
                      onChange={() => toggle(member.userId)}
                    />
                    <span className="text-[13px]">{fullName(member)}</span>
                  </label>
                </li>
              ))}
            </ul>
          </Field>
          {formError ? <InlineAlert>{formError}</InlineAlert> : null}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>انصراف</Button>
            <Button type="submit" loading={form.formState.isSubmitting}>ساخت پروژه</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
