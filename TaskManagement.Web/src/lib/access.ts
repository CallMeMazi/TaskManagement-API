import { OrganizationRole, ProjectRole } from "../types/api";

export function isOrganizationOwner(role: OrganizationRole | null | undefined) {
  return role === OrganizationRole.Owner;
}

export function canManageProjects(role: OrganizationRole | null | undefined) {
  return role === OrganizationRole.Owner || role === OrganizationRole.Admin;
}

export function canCreateTask(
  orgRole: OrganizationRole | null | undefined,
  projectRole: ProjectRole | null | undefined,
) {
  if (orgRole === OrganizationRole.Owner) return true;
  return projectRole === ProjectRole.Creator || projectRole === ProjectRole.Admin;
}
