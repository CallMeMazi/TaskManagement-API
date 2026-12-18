import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { fadeUp } from "../../lib/motion";
import type { TaskListItem } from "../../types/api";
import { TaskStatus } from "../../types/api";
import { taskPriorityMeta, taskStatusMeta } from "../../lib/labels";
import { deadlineClass, describeDeadline, faNum, isTaskOverdue, percent } from "../../lib/utils";
import { cn } from "../../lib/utils";
import { AvatarStack } from "../ui/Badge";
import { MetaBadge } from "../ui/MetaBadge";
import { ProgressBar } from "../ui/Progress";
import { Button } from "../ui/Button";

export function TaskCard({
  task,
  onOpen,
  index = 0,
}: {
  task: TaskListItem;
  onOpen: () => void;
  index?: number;
}) {
  const overdue = isTaskOverdue(task.taskDeadline, task.taskStatus);
  const deadline = describeDeadline(task.taskDeadline, task.taskStatus !== TaskStatus.InProgress);
  const priority = taskPriorityMeta[task.priority];

  return (
    <motion.article
      variants={fadeUp}
      custom={index}
      className={cn(
        "panel panel-interactive relative overflow-hidden",
        overdue && "border-danger/35",
      )}
    >
      <span className={cn("absolute inset-y-3 start-0 w-0.5 rounded-full", priority.bar)} aria-hidden />
      <button type="button" onClick={onOpen} className="w-full px-4 py-3.5 text-start">
        <div className="mb-2 flex items-center justify-between gap-2">
          <MetaBadge meta={taskStatusMeta[task.taskStatus]} />
          <span className={cn("text-[11px]", deadlineClass(deadline.tone))}>{deadline.label}</span>
        </div>
        <h3 className="line-clamp-2 text-[13.5px] font-medium leading-6 text-ink">{task.taskName}</h3>
        <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-faint">{task.taskDescription}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <AvatarStack people={task.assignees} />
          <span className="text-[11px] text-faint tabular-nums">{faNum(percent(task.taskProgress))}٪</span>
        </div>
        <ProgressBar className="mt-2" value={task.taskProgress} tone={priority.bar} label={task.taskName} />
        {task.isWorking ? <p className="mt-2 text-[11px] text-accent">جلسه‌ای روی این تسک باز است</p> : null}
        {!task.isActive && task.taskStatus === TaskStatus.InProgress ? (
          <p className="mt-2 text-[11px] text-warning">متوقف</p>
        ) : null}
      </button>
    </motion.article>
  );
}

export function TaskRow({
  task,
  onOpen,
  onStart,
  starting = false,
}: {
  task: TaskListItem;
  onOpen: () => void;
  onStart?: () => void;
  starting?: boolean;
}) {
  const overdue = isTaskOverdue(task.taskDeadline, task.taskStatus);
  const deadline = describeDeadline(task.taskDeadline, task.taskStatus !== TaskStatus.InProgress);
  const canStart =
    Boolean(onStart) && task.assignedToMe && !task.isWorking && task.isActive && task.taskStatus === TaskStatus.InProgress;

  return (
    <motion.article
      variants={fadeUp}
      className={cn(
        "panel panel-interactive relative flex items-stretch gap-3 overflow-hidden pe-3",
        overdue && "border-danger/35",
      )}
    >
      <span className={cn("absolute inset-y-3 start-0 w-0.5 rounded-full", taskPriorityMeta[task.priority].bar)} />
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 px-4 py-3.5 text-start">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate text-[14px] font-medium text-ink">{task.taskName}</h3>
          <MetaBadge meta={taskStatusMeta[task.taskStatus]} />
          <MetaBadge meta={taskPriorityMeta[task.priority]} />
          {task.isWorking ? <span className="text-[11px] text-accent">در حال کار</span> : null}
        </div>
        <p className="mt-1 truncate text-[12px] text-faint">
          {task.projName} · {task.orgName}
        </p>
        <div className="mt-2 flex items-center gap-3">
          <ProgressBar className="max-w-40" value={task.taskProgress} />
          <span className={cn("text-[11.5px]", deadlineClass(deadline.tone))}>{deadline.label}</span>
        </div>
      </button>
      {canStart ? (
        <div className="flex items-center">
          <Button type="button" variant="subtle" size="sm" loading={starting} onClick={onStart}>
            <Play className="size-3.5" aria-hidden />
            شروع
          </Button>
        </div>
      ) : null}
    </motion.article>
  );
}
