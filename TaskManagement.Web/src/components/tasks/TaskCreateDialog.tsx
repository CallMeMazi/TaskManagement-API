import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../auth/AuthProvider";
import { useCreateTask } from "../../features/tasks";
import { getErrorMessage } from "../../lib/api";
import { taskPriorityOptions } from "../../lib/labels";
import { taskSchema, type TaskValues } from "../../lib/schemas";
import { TaskPriority, TaskType, type ProjectMember } from "../../types/api";
import { defaultDeadlineInput, fromDateTimeInput, fullName, nowDateTimeInput } from "../../lib/utils";
import { toastSuccess } from "../../lib/feedback";
import { Button } from "../ui/Button";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "../ui/Dialog";
import { Field, Input, Textarea } from "../ui/Field";
import { Select } from "../ui/Select";
import { InlineAlert } from "../ui/InlineAlert";

const priorityByValue = {
  "1": TaskPriority.Low,
  "2": TaskPriority.Medium,
  "3": TaskPriority.High,
  "4": TaskPriority.Critical,
} as const;

export function TaskCreateDialog({
  open,
  onOpenChange,
  projectId,
  members,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  members: ProjectMember[];
}) {
  const { user } = useAuth();
  const createTask = useCreateTask();
  const [formError, setFormError] = useState<string | null>(null);
  const seeded = useRef(false);
  const form = useForm<TaskValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      taskName: "",
      taskDescription: "",
      taskDeadLine: defaultDeadlineInput(),
      taskType: "0",
      priority: "2",
      userIds: [],
    },
  });

  useEffect(() => {
    if (open) return;
    seeded.current = false;
    setFormError(null);
    form.reset({
      taskName: "",
      taskDescription: "",
      taskDeadLine: defaultDeadlineInput(),
      taskType: "0",
      priority: "2",
      userIds: [],
    });
  }, [open, form]);

  useEffect(() => {
    if (!open || seeded.current || members.length === 0) return;
    seeded.current = true;
    if (form.getValues("userIds").length > 0) return;
    const mine = members.find((member) => member.userId === user?.id);
    form.setValue("userIds", mine ? [mine.userId] : [members[0].userId], { shouldValidate: true });
  }, [open, members, user?.id, form]);

  const taskType = form.watch("taskType");
  const selected = form.watch("userIds");

  function toggleMember(userId: string) {
    if (taskType === "0") {
      form.setValue("userIds", [userId], { shouldValidate: true });
      return;
    }
    const next = selected.includes(userId) ? selected.filter((id) => id !== userId) : [...selected, userId];
    form.setValue("userIds", next, { shouldValidate: true });
  }

  async function onSubmit(values: TaskValues) {
    setFormError(null);
    try {
      await createTask.mutateAsync({
        projectId,
        taskName: values.taskName,
        taskDescription: values.taskDescription,
        taskDeadLine: fromDateTimeInput(values.taskDeadLine),
        taskType: values.taskType === "1" ? TaskType.Group : TaskType.Single,
        priority: priorityByValue[values.priority],
        userIds: values.userIds,
      });
      toastSuccess("تسک ساخته شد");
      onOpenChange(false);
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!form.formState.isSubmitting) onOpenChange(next); }}>
      <DialogContent className="max-w-lg">
        <DialogHeader
          eyebrow="تسک جدید"
          title="ثبت کار"
          description="مهلت باید در آینده باشد. تسک منفرد یک مسئول دارد و تسک گروهی حداکثر پنج نفر."
        />
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <Field label="نام" htmlFor="task-name" required error={form.formState.errors.taskName?.message}>
            <Input id="task-name" maxLength={50} aria-invalid={Boolean(form.formState.errors.taskName)} {...form.register("taskName")} />
          </Field>
          <Field label="توضیح" htmlFor="task-description" required error={form.formState.errors.taskDescription?.message}>
            <Textarea id="task-description" maxLength={150} aria-invalid={Boolean(form.formState.errors.taskDescription)} {...form.register("taskDescription")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="مهلت" htmlFor="task-deadline" required error={form.formState.errors.taskDeadLine?.message}>
              <Input
                id="task-deadline"
                type="datetime-local"
                dir="ltr"
                className="field-ltr"
                min={nowDateTimeInput()}
                aria-invalid={Boolean(form.formState.errors.taskDeadLine)}
                {...form.register("taskDeadLine")}
              />
            </Field>
            <Field label="اولویت" htmlFor="task-priority">
              <Select
                id="task-priority"
                value={form.watch("priority")}
                onValueChange={(value) => form.setValue("priority", value as TaskValues["priority"], { shouldValidate: true })}
                options={taskPriorityOptions.map((item) => ({ value: String(item.value), label: item.label }))}
              />
            </Field>
          </div>
          <Field label="نوع" htmlFor="task-type">
            <Select
              id="task-type"
              value={taskType}
              onValueChange={(value) => {
                const next = value as TaskValues["taskType"];
                form.setValue("taskType", next, { shouldValidate: true });
                if (next === "0" && selected.length > 1) {
                  form.setValue("userIds", selected.slice(0, 1), { shouldValidate: true });
                }
              }}
              options={[
                { value: "0", label: "منفرد" },
                { value: "1", label: "گروهی" },
              ]}
            />
          </Field>
          <Field label="مسئول‌ها" error={form.formState.errors.userIds?.message} hint={taskType === "0" ? "یک نفر" : "یک تا پنج نفر"}>
            {members.length === 0 ? (
              <p className="text-[12.5px] text-faint">عضو پروژه هنوز بارگذاری نشده.</p>
            ) : (
              <ul className="max-h-44 space-y-1.5 overflow-y-auto">
                {members.map((member) => {
                  const checked = selected.includes(member.userId);
                  return (
                    <li key={member.userId}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-3 py-2 transition hover:bg-raised/50">
                        <input
                          type={taskType === "0" ? "radio" : "checkbox"}
                          name="assignees"
                          className="size-4 accent-brand"
                          checked={checked}
                          onChange={() => toggleMember(member.userId)}
                        />
                        <span className="text-[13px] text-ink">{fullName(member)}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </Field>
          {formError ? <InlineAlert>{formError}</InlineAlert> : null}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={form.formState.isSubmitting}>
              انصراف
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting} disabled={members.length === 0}>
              ساخت تسک
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
