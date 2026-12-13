import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, authApi } from "../lib/api";
import type { SessionDetails, UserDetails } from "../types/api";

export function useUserLookup(mobileNumber: string) {
  const valid = /^09\d{9}$/.test(mobileNumber);
  return useQuery({
    queryKey: ["user-lookup", mobileNumber],
    queryFn: () =>
      api.get<UserDetails>("/API/User/lookup", { query: { mobileNumber } }),
    enabled: valid,
    retry: false,
    staleTime: 60_000,
  });
}

export function useSessions() {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: () => api.get<SessionDetails[]>("/API/Auth/sessions"),
  });
}

export function useRevokeSession() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (deviceId: string) => api.delete<void>(`/API/Auth/sessions/${encodeURIComponent(deviceId)}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ["sessions"] }),
  });
}

export function useRevokeOtherSessions() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<void>("/API/Auth/sessions/revoke-others"),
    onSuccess: () => client.invalidateQueries({ queryKey: ["sessions"] }),
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: (body: { email: string; firstName: string; lastName: string }) => authApi.updateMe(body),
  });
}

export function useChangePassword() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { oldPassword: string; newPassword: string; confirmPassword: string }) =>
      authApi.changePassword(body),
    onSuccess: () => client.invalidateQueries({ queryKey: ["sessions"] }),
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: (password: string) => authApi.deleteMe({ password }),
  });
}
