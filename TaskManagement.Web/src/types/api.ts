/**
 * These types mirror the ASP.NET Core DTOs.
 * Enum values are the numeric values serialized by System.Text.Json.
 * Identifiers are strings because snowflake values exceed Number.MAX_SAFE_INTEGER.
 */

export type Id = string;

export const TaskStatus = {
  InProgress: 0,
  Cancel: 1,
  Dead: 2,
  Finished: 3,
} as const;
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export const TaskType = {
  Single: 0,
  Group: 1,
} as const;
export type TaskType = (typeof TaskType)[keyof typeof TaskType];

export const TaskPriority = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
} as const;
export type TaskPriority = (typeof TaskPriority)[keyof typeof TaskPriority];

export const ProjectStatus = {
  InProgress: 0,
  Adjournment: 1,
  Cancel: 2,
  Finished: 3,
} as const;
export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];

export const OrganizationRole = {
  Owner: 0,
  Admin: 1,
  Member: 2,
} as const;
export type OrganizationRole = (typeof OrganizationRole)[keyof typeof OrganizationRole];

export const ProjectRole = {
  Creator: 0,
  Admin: 1,
  Member: 2,
} as const;
export type ProjectRole = (typeof ProjectRole)[keyof typeof ProjectRole];

export const InvitationStatus = {
  Pending: 0,
  Accepted: 1,
  Expired: 2,
  Revoked: 3,
} as const;
export type InvitationStatus = (typeof InvitationStatus)[keyof typeof InvitationStatus];

export interface UserDetails {
  id: Id;
  mobileNumber: string;
  email: string;
  firstName: string;
  lastName: string;
  points: number;
  createdAt: string;
  lastLoginDate: string | null;
}

export interface AuthTokens {
  accessTokenHash: string;
  refreshTokenHash: string;
  accessTokenExpiresAt?: string | null;
}

export interface SessionDetails {
  id: Id;
  userId: Id;
  accessTokenHash: string;
  refreshTokenHash: string;
  createdAt: string;
  lastUsedAt: string;
  expiredAt: string;
  deviceId: string;
  userIp: string;
  userAgent: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface OrganizationListItem {
  id: Id;
  orgName: string;
  secondOrgName: string;
  orgCode: string;
  orgDescription: string;
  isActive: boolean;
  maxUsers: number;
  memberCount: number;
  projectCount: number;
  myRole: OrganizationRole;
  isOwner: boolean;
  createdAt: string;
}

export interface OrganizationDetails {
  id: Id;
  ownerId: Id;
  orgName: string;
  secondOrgName: string;
  orgCode: string;
  orgDescription: string;
  isActive: boolean;
  maxUsers: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface OrganizationMember {
  userId: Id;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  role: OrganizationRole;
  joinedAt: string;
}

export interface ProjectListItem {
  id: Id;
  orgId: Id;
  orgName: string;
  projName: string;
  projDescription: string;
  projProgress: number;
  projStatus: ProjectStatus;
  isActive: boolean;
  projStartAt: string;
  projEndAt: string | null;
  projMaxUsers: number;
  projMaxTasks: number;
  memberCount: number;
  taskCount: number;
  openTaskCount: number;
  finishedTaskCount: number;
  myRole: ProjectRole | null;
  isCreator: boolean;
  createdAt: string;
}

export interface ProjectDetails {
  id: Id;
  orgId: Id;
  creatorId: Id;
  projName: string;
  projDescription: string;
  projProgress: number;
  projStatus: ProjectStatus;
  isActive: boolean;
  projStartAt: string;
  projEndAt: string | null;
  projMaxUsers: number;
  projMaxTasks: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface ProjectMember {
  userId: Id;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  role: ProjectRole;
  joinedAt: string;
}

export interface TaskAssignee {
  userId: Id;
  firstName: string;
  lastName: string;
}

export interface TaskListItem {
  id: Id;
  projId: Id;
  projName: string;
  orgId: Id;
  orgName: string;
  taskName: string;
  taskDescription: string;
  taskType: TaskType;
  taskStatus: TaskStatus;
  priority: TaskPriority;
  taskDeadline: string;
  taskProgress: number;
  isActive: boolean;
  assignees: TaskAssignee[];
  assignedToMe: boolean;
  isWorking: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface TaskDetails {
  id: Id;
  projId: Id;
  creatorId: Id;
  taskName: string;
  taskDescription: string;
  isActive: boolean;
  taskType: TaskType;
  taskStatus: TaskStatus;
  priority: TaskPriority;
  taskDeadline: string;
  taskProgress: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface TaskAssignment {
  id: Id;
  userId: Id;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  isInProgress: boolean;
  totalTimeSpent: number;
  startTaskCount: number;
  lastStartedAt: string | null;
  assignedAt: string;
}

export interface DashboardDeadline {
  id: Id;
  projectId: Id;
  taskName: string;
  projectName: string;
  taskDeadline: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignees: TaskAssignee[];
}

export interface DashboardActivity {
  id: Id;
  projectId: Id;
  taskName: string;
  projectName: string;
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;
  updatedAt: string;
}

export interface DashboardProject {
  id: Id;
  projName: string;
  projProgress: number;
  status: ProjectStatus;
  taskCount: number;
  finishedTaskCount: number;
}

export interface DashboardWorkload {
  userId: Id;
  firstName: string;
  lastName: string;
  role: OrganizationRole | null;
  openTasks: number;
  finishedTasks: number;
}

export interface Dashboard {
  totalTasks: number;
  inProgressTasks: number;
  finishedTasks: number;
  overdueTasks: number;
  canceledTasks: number;
  myOpenTasks: number;
  totalProjects: number;
  activeProjects: number;
  finishedProjects: number;
  memberCount: number;
  upcomingDeadlines: DashboardDeadline[];
  recentTasks: DashboardActivity[];
  projects: DashboardProject[];
  workload: DashboardWorkload[];
}

export interface OrganizationInvitation {
  id: Id;
  orgId: Id;
  userId: Id;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  token: string;
  status: InvitationStatus;
  expiredAt: string;
  revokedAt: string | null;
  createdAt: string;
}

export interface MyInvitation {
  id: Id;
  orgId: Id;
  orgName: string;
  secondOrgName: string;
  orgDescription: string;
  token: string;
  status: InvitationStatus;
  expiredAt: string;
  createdAt: string;
}

export interface ProblemDetailsLike {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  Errors?: string[] | null;
  errorMessages?: string[] | null;
  traceId?: string;
  isSuccess?: boolean;
}
