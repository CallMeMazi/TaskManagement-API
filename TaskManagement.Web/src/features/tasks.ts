import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { invalidateWorkspaceReferences, queryClient } from "../lib/queryClient";
import type {
  PagedResult,
  TaskAssignment,
  TaskDetails,
  TaskListItem,
  TaskPriority,
  TaskStatus,
  TaskType,
} from "../types/api";

export interface TaskFilterState {
  projectId?: string;
  orgId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  search?: string;
  sortBy?: string;
  descending?: boolean;
  page?: number;
  pageSize?: number;
}

export const taskKeys = {
  list: (filters: TaskFilterState) => ["tasks", filters] as const,
  my: (filters: Omit<TaskFilterState, "projectId" | "orgId" | "assigneeId" | "sortBy" | "descending">) =>
    ["my-tasks", filters] as const,
  detail: (taskId: string) => ["task", taskId] as const,
  assignments: (taskId: string) => ["task", taskId, "assignments"] as const,
};

export function useTasks(filters: TaskFilterState) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn: () =>
      api.get<PagedResult<TaskListItem>>("/API/Task", {
        query: {
          projectId: filters.projectId,
          orgId: filters.orgId,
          status: filters.status,
          priority: filters.priority,
          assigneeId: filters.assigneeId,
          search: filters.search || undefined,
          sortBy: filters.sortBy,
          descending: filters.descending,
          page: filters.page ?? 1,
          pageSize: filters.pageSize ?? 50,
        },
      }),
    enabled: Boolean(filters.projectId || filters.orgId),
    placeholderData: (previousData, previousQuery) => {
      const previous = previousQuery?.queryKey[1] as TaskFilterState | undefined;
      if (!previous || previous.projectId !== filters.projectId || previous.status !== filters.status) {
        return undefined;
      }
      return previousData;
    },
  });
}

export function useMyTasks(filters: {
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: taskKeys.my(filters),
    queryFn: () =>
      api.get<PagedResult<TaskListItem>>("/API/Task/me", {
        query: {
          status: filters.status,
          priority: filters.priority,
          search: filters.search || undefined,
          page: filters.page ?? 1,
          pageSize: filters.pageSize ?? 20,
        },
      }),
    placeholderData: keepPreviousData,
  });
}

export function useTask(taskId: string | undefined) {
  return useQuery({
    queryKey: taskKeys.detail(taskId ?? ""),
    queryFn: () => api.get<TaskDetails>(`/API/Task/${taskId}`),
    enabled: Boolean(taskId),
  });
}

export function useTaskAssignments(taskId: string | undefined) {
  return useQuery({
    queryKey: taskKeys.assignments(taskId ?? ""),
    queryFn: () => api.get<TaskAssignment[]>(`/API/Task/${taskId}/assignments`),
    enabled: Boolean(taskId),
  });
}

function invalidateTasks(taskId?: string) {
  invalidateWorkspaceReferences();
  if (taskId) void queryClient.invalidateQueries({ queryKey: ["task", taskId] });
}

export interface CreateTaskInput {
  projectId: string;
  taskName: string;
  taskDescription: string;
  taskType: TaskType;
  taskDeadLine: string;
  userIds: string[];
  priority: TaskPriority;
}

export function useCreateTask() {
  return useMutation({
    mutationFn: (input: CreateTaskInput) =>
      api.post<void>("/API/Task", {
        projId: input.projectId,
        taskName: input.taskName,
        taskDescription: input.taskDescription,
        taskType: input.taskType,
        taskDeadLine: input.taskDeadLine,
        userIds: input.userIds,
        priority: input.priority,
      }),
    onSuccess: () => invalidateTasks(),
  });
}

export function useUpdateTask(taskId: string) {
  return useMutation({
    mutationFn: (input: { taskName: string; taskDescription: string; taskDeadLine: string }) =>
      api.put<void>(`/API/Task/${taskId}`, input),
    onSuccess: () => invalidateTasks(taskId),
  });
}

export function useDeleteTask(taskId: string) {
  return useMutation({
    mutationFn: () => api.delete<void>(`/API/Task/${taskId}`),
    onSuccess: () => invalidateTasks(),
  });
}

export function useStartTask(taskId: string) {
  return useMutation({
    mutationFn: () => api.post<void>(`/API/Task/${taskId}/start`),
    onSuccess: () => invalidateTasks(taskId),
  });
}

export function useEndTask(taskId: string) {
  return useMutation({
    mutationFn: (taskInfoDescription: string) =>
      api.post<void>(`/API/Task/${taskId}/end`, { taskInfoDescription }),
    onSuccess: () => invalidateTasks(taskId),
  });
}

export function useChangeTaskStatus(taskId: string) {
  return useMutation({
    mutationFn: (taskStatus: TaskStatus) =>
      api.put<void>(`/API/Task/${taskId}/status`, { taskStatus }),
    onSuccess: () => invalidateTasks(taskId),
  });
}

export function useChangeTaskProgress(taskId: string) {
  return useMutation({
    mutationFn: (taskProgress: number) =>
      api.put<void>(`/API/Task/${taskId}/progress`, { taskProgress }),
    onSuccess: () => invalidateTasks(taskId),
  });
}

export function useChangeTaskPriority(taskId: string) {
  return useMutation({
    mutationFn: (priority: TaskPriority) =>
      api.put<void>(`/API/Task/${taskId}/priority`, { priority }),
    onSuccess: () => invalidateTasks(taskId),
  });
}

export function useChangeTaskActivity(taskId: string) {
  return useMutation({
    mutationFn: (isActive: boolean) =>
      api.post<void>(`/API/Task/${taskId}/activity`, { isActive }),
    onSuccess: () => invalidateTasks(taskId),
  });
}

export function useAssignTaskUser(taskId: string) {
  return useMutation({
    mutationFn: (input: { userId: string; projectId: string }) =>
      api.post<void>(`/API/Task/${taskId}/assignments`, input),
    onSuccess: () => invalidateTasks(taskId),
  });
}

export function useToggleTaskType(taskId: string) {
  return useMutation({
    mutationFn: () => api.post<void>(`/API/Task/${taskId}/type/toggle`),
    onSuccess: () => invalidateTasks(taskId),
  });
}

export function useStartTaskById() {
  return useMutation({
    mutationFn: (taskId: string) => api.post<void>(`/API/Task/${taskId}/start`),
    onSuccess: (_result, taskId) => invalidateTasks(taskId),
  });
}

export function useRemoveTaskUser(taskId: string) {
  return useMutation({
    mutationFn: (input: { userId: string; projectId: string }) =>
      api.delete<void>(
        `/API/Task/${taskId}/assignments/${input.userId}`,
        undefined,
        { query: { projectId: input.projectId } },
      ),
    onSuccess: () => invalidateTasks(taskId),
  });
}
