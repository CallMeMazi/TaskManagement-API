import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useOrganizations } from "../features/organizations";
import type { OrganizationListItem } from "../types/api";

const ACTIVE_ORG_KEY = "madar.active-org";
const EMPTY_ORGANIZATIONS: OrganizationListItem[] = [];

interface OrganizationContextValue {
  organizations: OrganizationListItem[];
  activeOrg: OrganizationListItem | null;
  activeOrgId: string | null;
  setActiveOrgId: (orgId: string) => void;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
}

const OrganizationContext = createContext<OrganizationContextValue | null>(null);

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, isError, error, refetch } = useOrganizations();
  const organizations = data ?? EMPTY_ORGANIZATIONS;
  const [activeOrgId, setActiveOrgIdState] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(ACTIVE_ORG_KEY);
    } catch {
      return null;
    }
  });

  const setActiveOrgId = useCallback((orgId: string) => {
    setActiveOrgIdState(orgId);
    try {
      window.localStorage.setItem(ACTIVE_ORG_KEY, orgId);
    } catch {
      // The selection still works for this session.
    }
  }, []);

  useEffect(() => {
    if (isLoading || data === undefined) return;

    if (data.length === 0) {
      if (activeOrgId !== null) setActiveOrgIdState(null);
      try {
        window.localStorage.removeItem(ACTIVE_ORG_KEY);
      } catch {
        // ignore storage limits
      }
      return;
    }

    const current = data.find((org) => org.id === activeOrgId);
    if (current) return;

    const fallback = data.find((org) => org.isActive) ?? data[0];
    if (fallback) {
      setActiveOrgIdState(fallback.id);
      try {
        window.localStorage.setItem(ACTIVE_ORG_KEY, fallback.id);
      } catch {
        // ignore storage limits
      }
    }
  }, [data, isLoading, activeOrgId]);

  const activeOrg = useMemo(() => {
    if (organizations.length === 0) return null;
    return (
      organizations.find((org) => org.id === activeOrgId) ??
      organizations.find((org) => org.isActive) ??
      organizations[0] ??
      null
    );
  }, [organizations, activeOrgId]);

  const value = useMemo<OrganizationContextValue>(
    () => ({
      organizations,
      activeOrg,
      activeOrgId: activeOrg?.id ?? null,
      setActiveOrgId,
      isLoading,
      isError,
      error,
      refetch,
    }),
    [organizations, activeOrg, setActiveOrgId, isLoading, isError, error, refetch],
  );

  return <OrganizationContext.Provider value={value}>{children}</OrganizationContext.Provider>;
}

export function useOrganizationContext(): OrganizationContextValue {
  const context = useContext(OrganizationContext);
  if (!context) throw new Error("useOrganizationContext must be used inside OrganizationProvider");
  return context;
}
