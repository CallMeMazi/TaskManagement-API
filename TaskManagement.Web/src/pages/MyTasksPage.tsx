import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ListTodo } from "lucide-react";
import { useMyTasks, useStartTaskById } from "../features/tasks";
import { taskPriorityOptions, taskStatusOptions } from "../lib/labels";
import { TaskPriority, TaskStatus } from "../types/api";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePageTitle } from "../hooks/usePageTitle";
import { toastError, toastSuccess } from "../lib/feedback";
import { PageHeader } from "../components/ui/PageHeader";
import { SearchField } from "../components/ui/SearchField";
import { Select } from "../components/ui/Select";
import { Pager } from "../components/ui/Pager";
import { EmptyState, ErrorState, ListSkeleton } from "../components/ui/States";
import { Stagger } from "../components/ui/Motion";
import { cn } from "../lib/utils";
import { TaskRow } from "../components/tasks/TaskCard";
import { TaskDrawer } from "../components/tasks/TaskDrawer";

export function MyTasksPage() {
  usePageTitle("تسک‌های من");
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);
  const startTask = useStartTaskById();
  const taskId = params.get("task") ?? undefined;

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, priority]);

  const query = useMyTasks({
    search: debouncedSearch,
    status: status === "all" ? undefined : (Number(status) as TaskStatus),
    priority: priority === "all" ? undefined : (Number(priority) as TaskPriority),
    page,
    pageSize: 10,
  });
  const filtered = Boolean(debouncedSearch || status !== "all" || priority !== "all");

  function openTask(id: string) {
    const next = new URLSearchParams(params);
    next.set("task", id);
    setParams(next);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="تسک‌های من"
        description="کارهایی که به شما سپرده شده، از همه سازمان‌ها. شروع جلسه از همین فهرست ممکن است؛ جزئیات در پنل کناری است."
      />

      <div className="flex flex-col gap-3 lg:flex-row">
        <SearchField value={search} onChange={setSearch} placeholder="جست‌وجو در نام یا توضیح" />
        <div className="grid grid-cols-2 gap-2 lg:w-[22rem]">
          <Select
            value={status}
            onValueChange={setStatus}
            options={[{ value: "all", label: "همه وضعیت‌ها" }, ...taskStatusOptions.map((item) => ({ value: String(item.value), label: item.label }))]}
          />
          <Select
            value={priority}
            onValueChange={setPriority}
            options={[{ value: "all", label: "همه اولویت‌ها" }, ...taskPriorityOptions.map((item) => ({ value: String(item.value), label: item.label }))]}
          />
        </div>
      </div>

      {query.isLoading ? (
        <ListSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : query.data && query.data.items.length > 0 ? (
        <Stagger className={cn("space-y-2.5", query.isPlaceholderData && query.isFetching && "opacity-60")}>
          {query.data.items.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onOpen={() => openTask(task.id)}
              starting={startTask.isPending && startTask.variables === task.id}
              onStart={() =>
                startTask.mutate(task.id, {
                  onSuccess: () => toastSuccess("جلسه شروع شد"),
                  onError: toastError,
                })
              }
            />
          ))}
          <Pager
            page={query.data.page}
            totalPages={query.data.totalPages}
            totalCount={query.data.totalCount}
            onPage={setPage}
          />
        </Stagger>
      ) : (
        <div className="panel">
          <EmptyState
            icon={ListTodo}
            title={filtered ? "تسکی با این فیلتر نیست" : "تسکی به شما سپرده نشده"}
            description={filtered ? "جست‌وجو یا فیلتر را عوض کنید." : "وقتی در پروژه‌ای مسئول یک تسک شوید، اینجا دیده می‌شود."}
          />
        </div>
      )}

      <TaskDrawer taskId={taskId} open={Boolean(taskId)} onOpenChange={(next) => { if (!next) {
        const cleared = new URLSearchParams(params);
        cleared.delete("task");
        setParams(cleared);
      } }} />
    </div>
  );
}
