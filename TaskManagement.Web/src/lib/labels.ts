import {
  InvitationStatus,
  OrganizationRole,
  ProjectRole,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
  TaskType,
} from "../types/api";

export interface Meta {
  label: string;
  badge: string;
  dot: string;
  text: string;
  bar: string;
}

export const taskStatusMeta: Record<TaskStatus, Meta> = {
  [TaskStatus.InProgress]: {
    label: "در حال انجام",
    badge: "border-info/25 bg-info/10 text-info",
    dot: "bg-info",
    text: "text-info",
    bar: "bg-info",
  },
  [TaskStatus.Finished]: {
    label: "تکمیل‌شده",
    badge: "border-success/25 bg-success/10 text-success",
    dot: "bg-success",
    text: "text-success",
    bar: "bg-success",
  },
  [TaskStatus.Cancel]: {
    label: "لغوشده",
    badge: "border-danger/25 bg-danger/10 text-danger",
    dot: "bg-danger",
    text: "text-danger",
    bar: "bg-danger",
  },
  [TaskStatus.Dead]: {
    label: "منقضی",
    badge: "border-warning/25 bg-warning/10 text-warning",
    dot: "bg-warning",
    text: "text-warning",
    bar: "bg-warning",
  },
};

export const taskPriorityMeta: Record<TaskPriority, Meta> = {
  [TaskPriority.Low]: {
    label: "کم",
    badge: "border-line bg-raised/80 text-muted",
    dot: "bg-muted",
    text: "text-muted",
    bar: "bg-muted",
  },
  [TaskPriority.Medium]: {
    label: "متوسط",
    badge: "border-info/25 bg-info/10 text-info",
    dot: "bg-info",
    text: "text-info",
    bar: "bg-info",
  },
  [TaskPriority.High]: {
    label: "زیاد",
    badge: "border-warning/25 bg-warning/10 text-warning",
    dot: "bg-warning",
    text: "text-warning",
    bar: "bg-warning",
  },
  [TaskPriority.Critical]: {
    label: "حیاتی",
    badge: "border-danger/30 bg-danger/12 text-danger",
    dot: "bg-danger",
    text: "text-danger",
    bar: "bg-danger",
  },
};

export const projectStatusMeta: Record<ProjectStatus, Meta> = {
  [ProjectStatus.InProgress]: {
    label: "در جریان",
    badge: "border-info/25 bg-info/10 text-info",
    dot: "bg-info",
    text: "text-info",
    bar: "bg-info",
  },
  [ProjectStatus.Adjournment]: {
    label: "در تعویق",
    badge: "border-warning/25 bg-warning/10 text-warning",
    dot: "bg-warning",
    text: "text-warning",
    bar: "bg-warning",
  },
  [ProjectStatus.Cancel]: {
    label: "لغوشده",
    badge: "border-danger/25 bg-danger/10 text-danger",
    dot: "bg-danger",
    text: "text-danger",
    bar: "bg-danger",
  },
  [ProjectStatus.Finished]: {
    label: "پایان‌یافته",
    badge: "border-success/25 bg-success/10 text-success",
    dot: "bg-success",
    text: "text-success",
    bar: "bg-success",
  },
};

export const organizationRoleMeta: Record<OrganizationRole, Meta> = {
  [OrganizationRole.Owner]: {
    label: "مالک",
    badge: "border-warning/25 bg-warning/10 text-warning",
    dot: "bg-warning",
    text: "text-warning",
    bar: "bg-warning",
  },
  [OrganizationRole.Admin]: {
    label: "ادمین",
    badge: "border-brand/30 bg-brand/12 text-brand-bright",
    dot: "bg-brand",
    text: "text-brand-bright",
    bar: "bg-brand",
  },
  [OrganizationRole.Member]: {
    label: "عضو",
    badge: "border-line bg-raised/80 text-muted",
    dot: "bg-muted",
    text: "text-muted",
    bar: "bg-muted",
  },
};

export const projectRoleMeta: Record<ProjectRole, Meta> = {
  [ProjectRole.Creator]: {
    label: "سازنده",
    badge: "border-warning/25 bg-warning/10 text-warning",
    dot: "bg-warning",
    text: "text-warning",
    bar: "bg-warning",
  },
  [ProjectRole.Admin]: {
    label: "ادمین",
    badge: "border-brand/30 bg-brand/12 text-brand-bright",
    dot: "bg-brand",
    text: "text-brand-bright",
    bar: "bg-brand",
  },
  [ProjectRole.Member]: {
    label: "عضو",
    badge: "border-line bg-raised/80 text-muted",
    dot: "bg-muted",
    text: "text-muted",
    bar: "bg-muted",
  },
};

export const invitationStatusMeta: Record<InvitationStatus, Meta> = {
  [InvitationStatus.Pending]: {
    label: "در انتظار",
    badge: "border-warning/25 bg-warning/10 text-warning",
    dot: "bg-warning",
    text: "text-warning",
    bar: "bg-warning",
  },
  [InvitationStatus.Accepted]: {
    label: "پذیرفته‌شده",
    badge: "border-success/25 bg-success/10 text-success",
    dot: "bg-success",
    text: "text-success",
    bar: "bg-success",
  },
  [InvitationStatus.Expired]: {
    label: "منقضی",
    badge: "border-line bg-raised/80 text-muted",
    dot: "bg-muted",
    text: "text-muted",
    bar: "bg-muted",
  },
  [InvitationStatus.Revoked]: {
    label: "لغوشده",
    badge: "border-danger/25 bg-danger/10 text-danger",
    dot: "bg-danger",
    text: "text-danger",
    bar: "bg-danger",
  },
};

export const taskTypeMeta: Record<TaskType, { label: string }> = {
  [TaskType.Single]: { label: "منفرد" },
  [TaskType.Group]: { label: "گروهی" },
};

export const taskStatusOptions = [
  { value: TaskStatus.InProgress, label: "در حال انجام" },
  { value: TaskStatus.Finished, label: "تکمیل‌شده" },
  { value: TaskStatus.Cancel, label: "لغوشده" },
  { value: TaskStatus.Dead, label: "منقضی" },
];

export const taskPriorityOptions = [
  { value: TaskPriority.Low, label: "کم" },
  { value: TaskPriority.Medium, label: "متوسط" },
  { value: TaskPriority.High, label: "زیاد" },
  { value: TaskPriority.Critical, label: "حیاتی" },
];

export const projectStatusOptions = [
  { value: ProjectStatus.InProgress, label: "در جریان" },
  { value: ProjectStatus.Adjournment, label: "در تعویق" },
  { value: ProjectStatus.Cancel, label: "لغوشده" },
  { value: ProjectStatus.Finished, label: "پایان‌یافته" },
];
