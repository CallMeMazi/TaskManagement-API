import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type {
  MyInvitation,
  OrganizationDetails,
  OrganizationInvitation,
  OrganizationListItem,
  OrganizationMember,
} from "../types/api";

export const organizationKeys = {
  all: ["organizations"] as const,
  list: (search = "") => ["organizations", search] as const,
  detail: (id: string) => ["organization", id] as const,
  members: (id: string, search = "") => ["organization", id, "members", search] as const,
  invitations: (id: string) => ["organization", id, "invitations"] as const,
  myInvitations: ["invitations", "me"] as const,
};

export function useOrganizations(search = "") {
  return useQuery({
    queryKey: organizationKeys.list(search),
    queryFn: () =>
      api.get<OrganizationListItem[]>("/API/Organization/mine", {
        query: search ? { search } : undefined,
      }),
  });
}

export function useOrganization(orgId: string | undefined) {
  return useQuery({
    queryKey: organizationKeys.detail(orgId ?? ""),
    queryFn: () => api.get<OrganizationDetails>(`/API/Organization/${orgId}`),
    enabled: Boolean(orgId),
  });
}

export function useOrganizationMembers(orgId: string | undefined, search = "") {
  return useQuery({
    queryKey: organizationKeys.members(orgId ?? "", search),
    queryFn: () =>
      api.get<OrganizationMember[]>(`/API/Organization/${orgId}/members`, {
        query: search ? { search } : undefined,
      }),
    enabled: Boolean(orgId),
  });
}

export function useOrganizationInvitations(orgId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: organizationKeys.invitations(orgId ?? ""),
    queryFn: () => api.get<OrganizationInvitation[]>(`/API/Invitation/organization/${orgId}/manage`),
    enabled: Boolean(orgId) && enabled,
  });
}

export function useMyInvitations() {
  return useQuery({
    queryKey: organizationKeys.myInvitations,
    queryFn: () => api.get<MyInvitation[]>("/API/Invitation/me"),
    retry: false,
  });
}

export interface CreateOrganizationInput {
  orgName: string;
  secondOrgName: string;
  orgDescription: string;
  maxUser: number;
}

export function useCreateOrganization() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateOrganizationInput) => api.post<void>("/API/Organization", input),
    onSuccess: () => client.invalidateQueries({ queryKey: organizationKeys.all }),
  });
}

export function useUpdateOrganization(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { orgName: string; secondOrgName: string; orgDescription: string }) =>
      api.put<void>(`/API/Organization/${orgId}`, input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.all });
      void client.invalidateQueries({ queryKey: organizationKeys.detail(orgId) });
    },
  });
}

export function useChangeOrganizationActivity(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { ownerPassword: string; isActive: boolean }) =>
      api.post<void>(`/API/Organization/${orgId}/activity`, input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.all });
      void client.invalidateQueries({ queryKey: organizationKeys.detail(orgId) });
    },
  });
}

export function useDeleteOrganization(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (ownerPassword: string) =>
      api.delete<void>(`/API/Organization/${orgId}`, { ownerPassword }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.all });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useAddOrganizationMember(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.post<void>(`/API/Organization/${orgId}/members`, { userId }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.members(orgId) });
      void client.invalidateQueries({ queryKey: organizationKeys.detail(orgId) });
      void client.invalidateQueries({ queryKey: organizationKeys.all });
    },
  });
}

export function useRemoveOrganizationMember(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.delete<void>(`/API/Organization/${orgId}/members/${userId}`),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.members(orgId) });
      void client.invalidateQueries({ queryKey: organizationKeys.all });
    },
  });
}

export function useLeaveOrganization(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete<void>(`/API/Organization/${orgId}/members/me`),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.all });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useChangeOrganizationRole(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { userId: string; role: "admin" | "member" }) =>
      api.put<void>(`/API/Organization/${orgId}/members/${input.userId}/role/${input.role}`),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.members(orgId) });
      void client.invalidateQueries({ queryKey: organizationKeys.detail(orgId) });
    },
  });
}

export function useCreateInvitation(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (userMobileNumber: string) =>
      api.post<string>(`/API/Invitation/organization/${orgId}`, { userMobileNumber }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.invitations(orgId) });
      void client.invalidateQueries({ queryKey: organizationKeys.myInvitations });
    },
  });
}

export function useRevokeInvitation(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) => api.delete<void>(`/API/Invitation/${invitationId}`),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.invitations(orgId) });
    },
  });
}

export function useAcceptInvitation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => api.post<void>("/API/Invitation/accept", { token }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: organizationKeys.all });
      void client.invalidateQueries({ queryKey: organizationKeys.myInvitations });
      void client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
