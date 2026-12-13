import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Dashboard } from "../types/api";

export function useDashboard(orgId: string | undefined) {
  return useQuery({
    queryKey: ["dashboard", orgId ?? "all"],
    queryFn: () => api.get<Dashboard>("/API/Dashboard", { query: { orgId } }),
    enabled: Boolean(orgId),
  });
}
