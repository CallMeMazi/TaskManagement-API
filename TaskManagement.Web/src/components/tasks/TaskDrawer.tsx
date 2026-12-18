import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../auth/AuthProvider";
import { useProject, useProjectMembers } from "../../features/projects";
import {
  useAssignTaskUser,
  useChangeTaskActivity,
  useChangeTaskPriority,
  useChangeTaskProgress,
  useChangeTaskStatus,
  useDeleteTask,
  useEndTask,
  useRemoveTaskUser,
  useStartTask,
  useTask,
  useTaskAssignments,
  useToggleTaskType,
  useUpdateTask,
} from "../../features/tasks";
import { taskPriorityMeta, taskPriorityOptions, taskStatusMeta, taskTypeMeta } from "../../lib/labels";
import { taskEditSchema, workNoteSchema, type TaskEditValues, type WorkNoteValues } from "../../lib/schemas";
import { TaskStatus, TaskType } from "../../types/api";
import {
  deadlineClass,
  describeDeadline,
  faNum,
  formatDateTime,
  formatRelativeTime,
  fromDateTimeInput,
  fullName,
  isTaskOverdue,
  nowDateTimeInput,
  percent,
  toDateTimeInput,
} from "../../lib/utils";
import { cn } from "../../lib/utils";
import { runAction } from "../../lib/feedback";
import { getErrorMessage } from "../../lib/api";
import { Sheet } from "../ui/Dialog";
import { Button } from "../ui/Button";
import { Field, Input, Textarea } from "../ui/Field";
import { Avatar } from "../ui/Badge";
import { MetaBadge } from "../ui/MetaBadge";
import { ProgressBar } from "../ui/Progress";
import { ErrorState, Skeleton } from "../ui/States";
import { InlineAlert } from "../ui/InlineAlert";
import { Select } from "../ui/Select";

export function TaskDrawer({
  taskId,
  open,
  onOpenChange,
}: {
  taskId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user } = useAuth();
  const taskQuery = useTask(open ? taskId : undefined);
  const assignmentsQuery = useTaskAssignments(open ? taskId : undefined);
  const task = taskQuery.data;
  const projectQuery = useProject(open ? task?.projId : undefined);
  const membersQuery = useProjectMembers(open ? task?.projId : undefined);
  const id = taskId ?? "";

  const updateTask = useUpdateTask(id);
  const removeTask = useDeleteTask(id);
  const startTask = useStartTask(id);
  const endTask = useEndTask(id);
  const changeStatus = useChangeTaskStatus(id);
  const changeProgress = useChangeTaskProgress(id);
  const changePriority = useChangeTaskPriority(id);
  const changeActivity = useChangeTaskActivity(id);
  const toggleType = useToggleTaskType(id);
  const assignUser = useAssignTaskUser(id);
  const removeUser = useRemoveTaskUser(id);

  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState<"delete" | "cancel" | null>(null);
  const [progress, setProgress] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const editForm = useForm<TaskEditValues>({
    resolver: zodResolver(taskEditSchema),
    defaultValues: { taskName: "", taskDescription: "", taskDeadLine: "" },
  });
  const noteForm = useForm<WorkNoteValues>({
    resolver: zodResolver(workNoteSchema),
    defaultValues: { taskInfoDescription: "" },
  });

  useEffect(() => {
    setEditing(false);
    setConfirm(null);
    setActionError(null);
    noteForm.reset({ taskInfoDescription: "" });
  }, [taskId, open, noteForm]);

  useEffect(() => {
    if (!task) return;
    setProgress(String(Math.min(100, Math.max(task.taskProgress + 1, 1))));
  }, [task]);

  const assignments = assignmentsQuery.data ?? [];
  const mine = assignments.find((item) => item.userId === user?.id);
  const sessionOpen = assignments.some((item) => item.isInProgress);
  const blocked = Boolean(task?.isActive && sessionOpen);
  const members = membersQuery.data ?? [];
  const available = members.filter((member) => !assignments.some((item) => item.userId === member.userId));

  function beginEdit() {
    if (!task) return;
    editForm.reset({
      taskName: task.taskName,
      taskDescription: task.taskDescription,
      taskDeadLine: toDateTimeInput(task.taskDeadline),
    });
    setEditing(true);
  }

  async function saveEdit(values: TaskEditValues) {
    const ok = await runAction(
      () =>
        updateTask.mutateAsync({
          taskName: values.taskName,
          taskDescription: values.taskDescription,
          taskDeadLine: fromDateTimeInput(values.taskDeadLine),
        }),
      "تسک به‌روز شد",
    );
    if (ok) setEditing(false);
  }

  async function saveProgress() {
    if (!task) return;
    const next = Number(progress);
    if (!Number.isInteger(next) || next <= task.taskProgress || next > 100) {
      setActionError("پیشرفت فقط می‌تواند از مقدار فعلی بیشتر شود و حداکثر ۱۰۰ است.");
      return;
    }
    setActionError(null);
    await runAction(() => changeProgress.mutateAsync(next), "پیشرفت ثبت شد");
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={task?.taskName ?? "تسک"}>
      <div className="ps-6 pe-14 pt-6 pb-10">
        {!taskId ? null : taskQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : taskQuery.isError || !task ? (
          <ErrorState error={taskQuery.error} onRetry={() => void taskQuery.refetch()} />
        ) : (
          <div className="space-y-6">
            <header>
              <p className="text-[12px] text-brand-bright">
                <Link to={`/projects/${task.projId}`} className="hover:text-ink" onClick={() => onOpenChange(false)}>
                  {projectQuery.data?.projName ?? "پروژه"}
                </Link>
              </p>
              <p className="mt-1 text-[22px] font-semibold tracking-tight text-ink">{task.taskName}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <MetaBadge meta={taskStatusMeta[task.taskStatus]} />
                <MetaBadge meta={taskPriorityMeta[task.priority]} />
                <span className="chip">{taskTypeMeta[task.taskType].label}</span>
                {!task.isActive ? <span className="chip text-warning">متوقف</span> : null}
              </div>
            </header>

            <p className="text-[13.5px] leading-7 text-muted">{task.taskDescription}</p>

            <div className="grid grid-cols-2 gap-3">
              <Info label="مهلت" value={formatDateTime(task.taskDeadline)} tone={deadlineClass(describeDeadline(task.taskDeadline, task.taskStatus !== TaskStatus.InProgress).tone)} />
              <Info label="پیشرفت" value={`${faNum(percent(task.taskProgress))}٪`} />
            </div>
            <ProgressBar value={task.taskProgress} tone={taskPriorityMeta[task.priority].bar} label="پیشرفت تسک" />
            <p className="text-[11.5px] text-faint">
              ساخته‌شده {formatRelativeTime(task.createdAt)}
              {task.updatedAt ? ` · به‌روز ${formatRelativeTime(task.updatedAt)}` : ""}
            </p>

            {mine ? (
              <section className="rounded-2xl border border-accent/25 bg-accent/10 p-4">
                <h3 className="text-[13px] font-medium text-ink">جلسه کاری شما</h3>
                <p className="mt-1 text-[12px] leading-6 text-muted">
                  {mine.isInProgress
                    ? "این جلسه باز است. برای بستن، یک گزارش کوتاه بنویسید."
                    : task.isActive && task.taskStatus === TaskStatus.InProgress
                      ? "شروع جلسه، زمان کار را برای شما ثبت می‌کند."
                      : "تا وقتی تسک فعال و در حال انجام نباشد، جلسه جدید شروع نمی‌شود."}
                </p>
                {mine.isInProgress ? (
                  <form
                    className="mt-3 space-y-3"
                    onSubmit={noteForm.handleSubmit(async (values) => {
                      const ok = await runAction(() => endTask.mutateAsync(values.taskInfoDescription), "جلسه بسته شد");
                      if (ok) noteForm.reset();
                    })}
                  >
                    <Field label="گزارش کار" htmlFor="work-note" required error={noteForm.formState.errors.taskInfoDescription?.message}>
                      <Textarea id="work-note" maxLength={200} {...noteForm.register("taskInfoDescription")} />
                    </Field>
                    <Button type="submit" size="sm" loading={endTask.isPending}>
                      پایان جلسه
                    </Button>
                  </form>
                ) : (
                  <Button
                    type="button"
                    className="mt-3"
                    size="sm"
                    loading={startTask.isPending}
                    disabled={!task.isActive || task.taskStatus !== TaskStatus.InProgress}
                    onClick={() => void runAction(() => startTask.mutateAsync(), "جلسه شروع شد")}
                  >
                    شروع کار
                  </Button>
                )}
                <p className="mt-3 text-[11px] text-faint">
                  {faNum(mine.totalTimeSpent)} ساعت ثبت‌شده · {faNum(mine.startTaskCount)} بار شروع
                </p>
              </section>
            ) : null}

            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[13px] font-medium">مسئول‌ها</h3>
                <span className="text-[11px] text-faint">{faNum(assignments.length)} نفر</span>
              </div>
              {assignmentsQuery.isLoading ? (
                <Skeleton className="h-12" />
              ) : (
                <ul className="space-y-2">
                  {assignments.map((person) => (
                    <li key={person.id} className="flex items-center gap-3 rounded-xl border border-line/80 px-3 py-2">
                      <Avatar firstName={person.firstName} lastName={person.lastName} seed={person.userId} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] text-ink">{fullName(person)}</p>
                        <p className="text-[11px] text-faint">
                          {person.isInProgress ? "در حال کار" : `${faNum(person.totalTimeSpent)} ساعت`}
                        </p>
                      </div>
                      {task.taskType === TaskType.Group && task.isActive && !person.isInProgress ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          loading={removeUser.isPending && removeUser.variables?.userId === person.userId}
                          onClick={() =>
                            void runAction(
                              () => removeUser.mutateAsync({ userId: person.userId, projectId: task.projId }),
                              "مسئول حذف شد",
                            )
                          }
                        >
                          حذف
                        </Button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}

              {task.taskType === TaskType.Group && task.isActive && assignments.length < 5 && available.length > 0 ? (
                <div className="mt-3 flex gap-2">
                  <Select
                    value={assigneeId || undefined}
                    onValueChange={setAssigneeId}
                    placeholder="افزودن مسئول"
                    options={available.map((member) => ({ value: member.userId, label: fullName(member) }))}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={!assigneeId}
                    loading={assignUser.isPending}
                    onClick={() =>
                      void runAction(
                        () => assignUser.mutateAsync({ userId: assigneeId, projectId: task.projId }),
                        "مسئول اضافه شد",
                      ).then((ok) => {
                        if (ok) setAssigneeId("");
                      })
                    }
                  >
                    افزودن
                  </Button>
                </div>
              ) : null}
            </section>

            {blocked ? (
              <InlineAlert tone="warning">تا وقتی جلسه‌ای باز است، وضعیت تسک عوض نمی‌شود.</InlineAlert>
            ) : null}
            {actionError ? <InlineAlert>{actionError}</InlineAlert> : null}

            <section className="space-y-3">
              <h3 className="text-[13px] font-medium">اولویت</h3>
              <div className="flex flex-wrap gap-2">
                {taskPriorityOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    disabled={changePriority.isPending}
                    aria-pressed={task.priority === option.value}
                    onClick={() => {
                      if (option.value === task.priority) return;
                      void runAction(() => changePriority.mutateAsync(option.value), "اولویت تغییر کرد");
                    }}
                    className={cn(
                      "chip",
                      task.priority === option.value && taskPriorityMeta[option.value].badge,
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </section>

            {task.isActive && task.taskStatus === TaskStatus.InProgress && task.taskProgress < 100 ? (
              <section className="flex items-end gap-2">
                <Field label="پیشرفت جدید" htmlFor="task-progress" hint="فقط بیشتر از مقدار فعلی" className="max-w-40">
                  <Input
                    id="task-progress"
                    type="number"
                    min={Math.max(1, task.taskProgress + 1)}
                    max={100}
                    value={progress}
                    onChange={(event) => setProgress(event.target.value)}
                  />
                </Field>
                <Button type="button" variant="secondary" loading={changeProgress.isPending} onClick={() => void saveProgress()}>
                  ثبت
                </Button>
              </section>
            ) : null}

            <section className="flex flex-wrap gap-2">
              {task.taskStatus === TaskStatus.InProgress ? (
                <Button
                  type="button"
                  variant="secondary"
                  loading={changeActivity.isPending}
                  disabled={blocked}
                  onClick={() =>
                    void runAction(
                      () => changeActivity.mutateAsync(!task.isActive),
                      task.isActive ? "تسک متوقف شد" : "تسک دوباره فعال شد",
                    )
                  }
                >
                  {task.isActive ? "توقف" : "فعال‌سازی"}
                </Button>
              ) : null}
              {task.taskStatus === TaskStatus.InProgress ? (
                <Button
                  type="button"
                  loading={changeStatus.isPending}
                  disabled={blocked}
                  onClick={() => void runAction(() => changeStatus.mutateAsync(TaskStatus.Finished), "تسک تکمیل شد")}
                >
                  تکمیل
                </Button>
              ) : null}
              {task.taskStatus === TaskStatus.InProgress && isTaskOverdue(task.taskDeadline, task.taskStatus) ? (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={blocked}
                  loading={changeStatus.isPending}
                  onClick={() => void runAction(() => changeStatus.mutateAsync(TaskStatus.Dead), "تسک منقضی ثبت شد")}
                >
                  ثبت انقضا
                </Button>
              ) : null}
              {task.taskStatus === TaskStatus.InProgress ? (
                <Button type="button" variant="danger" disabled={blocked} onClick={() => setConfirm("cancel")}>
                  لغو تسک
                </Button>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                loading={toggleType.isPending}
                onClick={() => void runAction(() => toggleType.mutateAsync(), "نوع تسک عوض شد")}
              >
                تبدیل به {task.taskType === TaskType.Single ? "گروهی" : "منفرد"}
              </Button>
            </section>

            {confirm === "cancel" ? (
              <ConfirmRow
                text="لغو، تسک را می‌بندد و دیگر قابل بازگشت نیست."
                confirmLabel="لغو تسک"
                loading={changeStatus.isPending}
                onCancel={() => setConfirm(null)}
                onConfirm={() =>
                  void runAction(() => changeStatus.mutateAsync(TaskStatus.Cancel), "تسک لغو شد").then((ok) => {
                    if (ok) setConfirm(null);
                  })
                }
              />
            ) : null}

            <section className="border-t border-line/80 pt-5">
              {editing ? (
                <form className="space-y-3" onSubmit={editForm.handleSubmit(saveEdit)} noValidate>
                  <Field label="نام" htmlFor="edit-name" required error={editForm.formState.errors.taskName?.message}>
                    <Input id="edit-name" maxLength={50} {...editForm.register("taskName")} />
                  </Field>
                  <Field label="توضیح" htmlFor="edit-description" required error={editForm.formState.errors.taskDescription?.message}>
                    <Textarea id="edit-description" maxLength={150} {...editForm.register("taskDescription")} />
                  </Field>
                  <Field label="مهلت" htmlFor="edit-deadline" required error={editForm.formState.errors.taskDeadLine?.message} hint="مهلت جدید باید در آینده باشد">
                    <Input id="edit-deadline" type="datetime-local" dir="ltr" className="field-ltr" min={nowDateTimeInput()} {...editForm.register("taskDeadLine")} />
                  </Field>
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" loading={updateTask.isPending}>ذخیره</Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>انصراف</Button>
                  </div>
                </form>
              ) : (
                <Button type="button" variant="secondary" onClick={beginEdit}>
                  ویرایش نام و مهلت
                </Button>
              )}
            </section>

            <section className="border-t border-line/80 pt-5">
              {confirm === "delete" ? (
                <ConfirmRow
                  text="حذف، تسک و تخصیص‌هایش را از فهرست برمی‌دارد."
                  confirmLabel="حذف"
                  loading={removeTask.isPending}
                  onCancel={() => setConfirm(null)}
                  onConfirm={() =>
                    void runAction(() => removeTask.mutateAsync(), "تسک حذف شد").then((ok) => {
                      if (ok) onOpenChange(false);
                    })
                  }
                />
              ) : (
                <Button type="button" variant="danger" onClick={() => setConfirm("delete")}>
                  حذف تسک
                </Button>
              )}
              {removeTask.isError ? <p className="error-text">{getErrorMessage(removeTask.error)}</p> : null}
            </section>
          </div>
        )}
      </div>
    </Sheet>
  );
}

function Info({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-xl border border-line/80 bg-elevated/40 px-3 py-2.5">
      <p className="text-[11px] text-faint">{label}</p>
      <p className={cn("mt-1 text-[13px] text-ink", tone)}>{value}</p>
    </div>
  );
}

function ConfirmRow({
  text,
  confirmLabel,
  loading,
  onConfirm,
  onCancel,
}: {
  text: string;
  confirmLabel: string;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="rounded-xl border border-danger/30 bg-danger/10 p-3">
      <p className="text-[12.5px] leading-6 text-muted">{text}</p>
      <div className="mt-3 flex gap-2">
        <Button type="button" variant="danger" size="sm" loading={loading} onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          انصراف
        </Button>
      </div>
    </div>
  );
}
