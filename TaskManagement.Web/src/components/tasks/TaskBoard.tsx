import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthProvider";
import { useTasks } from "../../features/tasks";
import { taskPriorityOptions, taskStatusMeta } from "../../lib/labels";
import { TaskPriority, TaskStatus, type TaskPriority as TaskPriorityValue } from "../../types/api";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { cn, faNum } from "../../lib/utils";
import { SearchField } from "../ui/SearchField";
import { Select } from "../ui/Select";
import { Pager } from "../ui/Pager";
import { ErrorState } from "../ui/States";
import { Stagger } from "../ui/Motion";
import { TaskCard } from "./TaskCard";

const columns = [
  TaskStatus.InProgress,
  TaskStatus.Finished,
  TaskStatus.Cancel,
  TaskStatus.Dead,
] as const;

export function TaskBoard({
  projectId,
  onOpen,
}: {
  projectId: string;
  onOpen: (taskId: string) => void;
}) {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<string>("all");
  const [mineOnly, setMineOnly] = useState(false);
  const [pages, setPages] = useState<Record<number, number>>({});
  const debouncedSearch = useDebouncedValue(search);

  useEffect(() => {
    setPages({});
  }, [debouncedSearch, priority, mineOnly, projectId]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchField value={search} onChange={setSearch} placeholder="جست‌وجوی نام یا توضیح تسک" />
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-40">
            <Select
              value={priority}
              onValueChange={setPriority}
              options={[{ value: "all", label: "همه اولویت‌ها" }, ...taskPriorityOptions.map((item) => ({ value: String(item.value), label: item.label }))]}
            />
          </div>
          <button
            type="button"
            onClick={() => setMineOnly((value) => !value)}
            className="chip h-11 px-3"
            data-active={mineOnly}
            aria-pressed={mineOnly}
          >
            <span className={mineOnly ? "text-brand-bright" : ""}>فقط تسک‌های من</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-4">
        {columns.map((status) => (
          <BoardColumn
            key={status}
            projectId={projectId}
            status={status}
            search={debouncedSearch}
            priority={priority === "all" ? undefined : (Number(priority) as TaskPriorityValue)}
            assigneeId={mineOnly ? user?.id : undefined}
            page={pages[status] ?? 1}
            onPage={(page) => setPages((current) => ({ ...current, [status]: page }))}
            onOpen={onOpen}
            filtered={Boolean(debouncedSearch || priority !== "all" || mineOnly)}
          />
        ))}
      </div>
    </div>
  );
}

function BoardColumn({
  projectId,
  status,
  search,
  priority,
  assigneeId,
  page,
  onPage,
  onOpen,
  filtered,
}: {
  projectId: string;
  status: TaskStatus;
  search: string;
  priority?: TaskPriority;
  assigneeId?: string;
  page: number;
  onPage: (page: number) => void;
  onOpen: (taskId: string) => void;
  filtered: boolean;
}) {
  const query = useTasks({
    projectId,
    status,
    priority,
    assigneeId,
    search,
    sortBy: "deadline",
    descending: false,
    page,
    pageSize: 12,
  });
  const meta = taskStatusMeta[status];

  return (
    <section className="min-w-0 rounded-[1.35rem] border border-white/[0.05] bg-elevated/30 p-3">
      <header className="mb-3 flex items-center justify-between px-1">
        <h3 className="flex items-center gap-2 text-[13px] font-medium text-ink">
          <span className={`size-1.5 rounded-full ${meta.dot}`} />
          {meta.label}
        </h3>
        <span className="text-[11px] text-faint tabular-nums">{faNum(query.data?.totalCount ?? 0)}</span>
      </header>

      {query.isLoading ? (
        <div className="space-y-2">
          <div className="skeleton h-28" />
          <div className="skeleton h-28" />
        </div>
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : query.data && query.data.items.length > 0 ? (
        <Stagger fast className={cn("space-y-2.5", query.isPlaceholderData && query.isFetching && "opacity-60")}>
          {query.data.items.map((task, index) => (
            <TaskCard key={task.id} task={task} index={index} onOpen={() => onOpen(task.id)} />
          ))}
          <Pager page={query.data.page} totalPages={query.data.totalPages} onPage={onPage} />
        </Stagger>
      ) : (
        <p className="px-2 py-8 text-center text-[12px] text-faint">{filtered ? "با این فیلتر موردی نیست" : "موردی نیست"}</p>
      )}
    </section>
  );
}
