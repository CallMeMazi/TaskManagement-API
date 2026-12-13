import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { queryClient } from "../lib/queryClient";
import type {
  ProjectDetails,
  ProjectListItem,
  ProjectMember,
  ProjectStatus,
} from "../types/api";

export const projectKeys = {
  all: ["projects"] as const,
  list: (orgId: string, search = "", status?: ProjectStatus) =>
    ["projects", orgId, search, status ?? "all"] as const,
  detail: (projectId: string) => ["project", projectId] as const,
  members: (projectId: string) => ["project", projectId, "members"] as const,
};

export function useProjects(orgId: string | undefined, search = "", status?: ProjectStatus) {
  return useQuery({
    queryKey: projectKeys.list(orgId ?? "", search, status),
    queryFn: () =>
      api.get<ProjectListItem[]>(`/API/Project/organization/${orgId}`, {
        query: { search: search || undefined, status },
      }),
    enabled: Boolean(orgId),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === (orgId ?? "") ? previousData : undefined,
  });
}

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: projectKeys.detail(projectId ?? ""),
    queryFn: () => api.get<ProjectDetails>(`/API/Project/${projectId}`),
    enabled: Boolean(projectId),
  });
}

export function useProjectMembers(projectId: string | undefined) {
  return useQuery({
    queryKey: projectKeys.members(projectId ?? ""),
    queryFn: () => api.get<ProjectMember[]>(`/API/Project/${projectId}/members`),
    enabled: Boolean(projectId),
  });
}

function invalidateProject(projectId: string) {
  void queryClient.invalidateQueries({ queryKey: projectKeys.all });
  void queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
  void queryClient.invalidateQueries({ queryKey: projectKeys.members(projectId) });
  void queryClient.invalidateQueries({ queryKey: ["tasks"] });
  void queryClient.invalidateQueries({ queryKey: ["my-tasks"] });
  void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  void queryClient.invalidateQueries({ queryKey: ["organizations"] });
}

export interface CreateProjectInput {
  projName: string;
  projDescription: string;
  orgId: string;
  maxUser: number;
  maxTask: number;
  userIds?: string[];
}

export function useCreateProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProjectInput) =>
      api.post<void>("/API/Project", { ...input, userIds: input.userIds ?? [] }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: projectKeys.all });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
      void client.invalidateQueries({ queryKey: ["organizations"] });
    },
  });
}

export function useUpdateProject(projectId: string) {
  return useMutation({
    mutationFn: (input: { projName: string; projDescription: string }) =>
      api.put<void>(`/API/Project/${projectId}`, input),
    onSuccess: () => invalidateProject(projectId),
  });
}

export function useDeleteProject(projectId: string) {
  return useMutation({
    mutationFn: (userPassword: string) =>
      api.delete<void>(`/API/Project/${projectId}`, { userPassword }),
    onSuccess: () => invalidateProject(projectId),
  });
}

export function useChangeProjectActivity(projectId: string) {
  return useMutation({
    mutationFn: (input: { userPassword: string; isActive: boolean }) =>
      api.post<void>(`/API/Project/${projectId}/activity`, input),
    onSuccess: () => invalidateProject(projectId),
  });
}

export function useChangeProjectProgress(projectId: string) {
  return useMutation({
    mutationFn: (projectProgress: number) =>
      api.put<void>(`/API/Project/${projectId}/progress`, { projectProgress }),
    onSuccess: () => invalidateProject(projectId),
  });
}

export function useChangeProjectStatus(projectId: string) {
  return useMutation({
    mutationFn: (input: { projectStatus: ProjectStatus; userPassword: string }) =>
      api.put<void>(`/API/Project/${projectId}/status`, input),
    onSuccess: () => invalidateProject(projectId),
  });
}

export function useAddProjectMember(projectId: string) {
  return useMutation({
    mutationFn: (userId: string) => api.post<void>(`/API/Project/${projectId}/members`, { userId }),
    onSuccess: () => invalidateProject(projectId),
  });
}

export function useRemoveProjectMember(projectId: string) {
  return useMutation({
    mutationFn: (userId: string) =>
      api.delete<void>(`/API/Project/${projectId}/members/${userId}`),
    onSuccess: () => invalidateProject(projectId),
  });
}

export function useChangeProjectMemberRole(projectId: string) {
  return useMutation({
    mutationFn: (input: { userId: string; role: "admin" | "member" }) =>
      api.put<void>(`/API/Project/${projectId}/members/${input.userId}/role/${input.role}`),
    onSuccess: () => invalidateProject(projectId),
  });
}
