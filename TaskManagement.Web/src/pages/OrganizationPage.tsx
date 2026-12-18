import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { useOrganizationContext } from "../organization/OrganizationProvider";
import {
  useAddOrganizationMember,
  useChangeOrganizationActivity,
  useChangeOrganizationRole,
  useCreateInvitation,
  useDeleteOrganization,
  useLeaveOrganization,
  useOrganization,
  useOrganizationInvitations,
  useOrganizationMembers,
  useRemoveOrganizationMember,
  useRevokeInvitation,
  useUpdateOrganization,
} from "../features/organizations";
import { useUserLookup } from "../features/users";
import { invitationStatusMeta, organizationRoleMeta } from "../lib/labels";
import { organizationUpdateSchema, type OrganizationUpdateValues } from "../lib/schemas";
import { InvitationStatus, OrganizationRole } from "../types/api";
import { copyText, faNum, formatDate, formatDateTime, fullName } from "../lib/utils";
import { getErrorMessage } from "../lib/api";
import { runAction, toastError, toastSuccess } from "../lib/feedback";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePageTitle } from "../hooks/usePageTitle";
import { PageHeader } from "../components/ui/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/Tabs";
import { Button } from "../components/ui/Button";
import { Field, Input, Textarea } from "../components/ui/Field";
import { SearchField } from "../components/ui/SearchField";
import { Avatar } from "../components/ui/Badge";
import { MetaBadge } from "../components/ui/MetaBadge";
import { ConfirmDialog } from "../components/ui/Dialog";
import { InlineAlert } from "../components/ui/InlineAlert";
import { ErrorState, ListSkeleton, PageSkeleton } from "../components/ui/States";

export function OrganizationPage() {
  const { orgId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const workspace = useOrganizationContext();
  const organization = useOrganization(orgId);
  const listed = workspace.organizations.find((item) => item.id === orgId);
  const isOwner = listed?.isOwner ?? false;
  usePageTitle(organization.data?.orgName ?? "سازمان");

  if (organization.isLoading) return <PageSkeleton />;
  if (organization.isError || !organization.data) {
    return <ErrorState error={organization.error} onRetry={() => void organization.refetch()} />;
  }

  const org = organization.data;
  const requestedTab = params.get("tab");
  const tab =
    requestedTab === "invites" && isOwner
      ? "invites"
      : requestedTab === "settings" && isOwner
        ? "settings"
        : "members";

  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[{ label: "سازمان‌ها", to: "/organizations" }, { label: org.orgName }]}
        eyebrow={org.orgCode}
        title={org.orgName}
        description={org.orgDescription}
        actions={
          <Button
            variant="secondary"
            onClick={() => void copyText(org.orgCode).then(() => toastSuccess("کد سازمان کپی شد")).catch(() => toastError(new Error("کپی ممکن نشد")))}
          >
            <Copy className="size-4" aria-hidden />
            کپی کد
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {listed ? <MetaBadge meta={organizationRoleMeta[listed.myRole]} /> : null}
        <span className="chip">{org.isActive ? "فعال" : "غیرفعال"}</span>
        <span className="chip">ظرفیت {faNum(org.maxUsers)}</span>
        <span className="chip">از {formatDate(org.createdAt)}</span>
      </div>

      <Tabs
        value={tab}
        onValueChange={(next) => {
          const nextParams = new URLSearchParams(params);
          if (next === "members") nextParams.delete("tab");
          else nextParams.set("tab", next);
          setParams(nextParams, { replace: true });
        }}
      >
        <TabsList className="border-b border-line/80">
          <TabsTrigger value="members">اعضا</TabsTrigger>
          {isOwner ? <TabsTrigger value="invites">دعوت‌ها</TabsTrigger> : null}
          {isOwner ? <TabsTrigger value="settings">تنظیمات</TabsTrigger> : null}
        </TabsList>

        <TabsContent value="members">
          <MembersPanel orgId={orgId} isOwner={isOwner} currentUserId={user?.id} />
        </TabsContent>
        {isOwner ? (
          <TabsContent value="invites">
            <InvitationsPanel orgId={orgId} />
          </TabsContent>
        ) : null}
        {isOwner ? (
          <TabsContent value="settings">
            <SettingsPanel
              orgId={orgId}
              isActive={org.isActive}
              initial={{
                orgName: org.orgName,
                secondOrgName: org.secondOrgName,
                orgDescription: org.orgDescription,
              }}
              onDeleted={() => navigate("/organizations")}
            />
          </TabsContent>
        ) : null}
      </Tabs>

      {!isOwner ? (
        <LeaveBox orgId={orgId} onLeft={() => navigate("/organizations")} />
      ) : null}
    </div>
  );
}

function MembersPanel({
  orgId,
  isOwner,
  currentUserId,
}: {
  orgId: string;
  isOwner: boolean;
  currentUserId?: string;
}) {
  const [search, setSearch] = useState("");
  const [mobile, setMobile] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const debouncedMobile = useDebouncedValue(mobile.trim(), 400);
  const members = useOrganizationMembers(orgId, debouncedSearch);
  const lookup = useUserLookup(debouncedMobile);
  const addMember = useAddOrganizationMember(orgId);
  const removeMember = useRemoveOrganizationMember(orgId);
  const changeRole = useChangeOrganizationRole(orgId);

  return (
    <div className="space-y-4">
      <SearchField value={search} onChange={setSearch} placeholder="جست‌وجوی عضو" />
      {isOwner ? (
        <div className="panel space-y-3 p-4">
          <Field label="افزودن مستقیم با موبایل" htmlFor="member-mobile" hint="کاربر باید از قبل حساب داشته باشد. این مسیر دعوت نیست.">
            <Input
              id="member-mobile"
              dir="ltr"
              className="field-ltr"
              inputMode="numeric"
              placeholder="09123456789"
              value={mobile}
              onChange={(event) => setMobile(event.target.value)}
            />
          </Field>
          {lookup.isFetching ? <p className="text-[12px] text-faint">در حال جست‌وجو…</p> : null}
          {lookup.isError && /^09\d{9}$/.test(debouncedMobile) ? <InlineAlert>{getErrorMessage(lookup.error)}</InlineAlert> : null}
          {lookup.data && lookup.data.mobileNumber === debouncedMobile && !lookup.isFetching ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
              <div>
                <p className="text-[13px] text-ink">{fullName(lookup.data)}</p>
                <p className="text-[11px] text-faint" dir="ltr">{lookup.data.mobileNumber}</p>
              </div>
              <Button
                type="button"
                size="sm"
                loading={addMember.isPending}
                onClick={() =>
                  void runAction(() => addMember.mutateAsync(lookup.data.id), "عضو اضافه شد").then((ok) => {
                    if (ok) setMobile("");
                  })
                }
              >
                افزودن
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      {members.isLoading ? (
        <ListSkeleton rows={4} />
      ) : members.isError ? (
        <ErrorState error={members.error} onRetry={() => void members.refetch()} />
      ) : (
        <ul className="space-y-2">
          {(members.data ?? []).map((member) => (
            <li key={member.userId} className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <Avatar firstName={member.firstName} lastName={member.lastName} seed={member.userId} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium text-ink">{fullName(member)}</p>
                <p className="truncate text-[11.5px] text-faint" dir="ltr">{member.mobileNumber}</p>
              </div>
              <MetaBadge meta={organizationRoleMeta[member.role]} />
              {isOwner && member.role !== OrganizationRole.Owner && member.userId !== currentUserId ? (
                <div className="flex flex-wrap gap-2">
                  {member.role === OrganizationRole.Member ? (
                    <Button type="button" size="sm" variant="secondary" loading={changeRole.isPending && changeRole.variables?.userId === member.userId} onClick={() => void runAction(() => changeRole.mutateAsync({ userId: member.userId, role: "admin" }), "نقش ادمین شد")}>
                      ادمین
                    </Button>
                  ) : (
                    <Button type="button" size="sm" variant="secondary" loading={changeRole.isPending && changeRole.variables?.userId === member.userId} onClick={() => void runAction(() => changeRole.mutateAsync({ userId: member.userId, role: "member" }), "نقش عضو شد")}>
                      عضو عادی
                    </Button>
                  )}
                  <Button type="button" size="sm" variant="danger" loading={removeMember.isPending && removeMember.variables === member.userId} onClick={() => void runAction(() => removeMember.mutateAsync(member.userId), "عضو حذف شد")}>
                    حذف
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function InvitationsPanel({ orgId }: { orgId: string }) {
  const [mobile, setMobile] = useState("");
  const [issuedToken, setIssuedToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const invitations = useOrganizationInvitations(orgId);
  const createInvite = useCreateInvitation(orgId);
  const revoke = useRevokeInvitation(orgId);

  async function submit() {
    setError(null);
    setIssuedToken(null);
    if (!/^09\d{9}$/.test(mobile)) {
      setError("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
      return;
    }
    try {
      const token = await createInvite.mutateAsync(mobile);
      setIssuedToken(token);
      setMobile("");
      toastSuccess("دعوت ساخته شد");
    } catch (inviteError) {
      setError(getErrorMessage(inviteError));
    }
  }

  return (
    <div className="space-y-4">
      <div className="panel space-y-3 p-4">
        <Field label="دعوت با شماره موبایل" htmlFor="invite-mobile" hint="کاربر دعوت را در بخش دعوت‌ها می‌بیند و باید آن را بپذیرد.">
          <Input id="invite-mobile" dir="ltr" className="field-ltr" inputMode="numeric" value={mobile} onChange={(event) => setMobile(event.target.value)} placeholder="09123456789" />
        </Field>
        {error ? <InlineAlert>{error}</InlineAlert> : null}
        {issuedToken ? (
          <div className="rounded-xl border border-line bg-elevated/50 p-3">
            <p className="text-[12px] text-muted">توکن دعوت</p>
            <p className="mt-1 break-all font-mono text-[12px] text-ink" dir="ltr">{issuedToken}</p>
            <Button type="button" className="mt-3" size="sm" variant="secondary" onClick={() => void copyText(issuedToken).then(() => toastSuccess("توکن کپی شد"))}>
              کپی توکن
            </Button>
          </div>
        ) : null}
        <Button type="button" loading={createInvite.isPending} onClick={() => void submit()}>
          صدور دعوت
        </Button>
      </div>

      {invitations.isLoading ? (
        <ListSkeleton rows={3} />
      ) : invitations.isError ? (
        <ErrorState error={invitations.error} onRetry={() => void invitations.refetch()} />
      ) : (
        <ul className="space-y-2">
          {(invitations.data ?? []).map((invitation) => (
            <li key={invitation.id} className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-medium text-ink">{fullName(invitation)}</p>
                <p className="text-[11.5px] text-faint" dir="ltr">{invitation.mobileNumber}</p>
                <p className="mt-1 text-[11px] text-faint">تا {formatDateTime(invitation.expiredAt)}</p>
              </div>
              <MetaBadge meta={invitationStatusMeta[invitation.status]} />
              {invitation.status === InvitationStatus.Pending ? (
                <Button type="button" size="sm" variant="danger" loading={revoke.isPending && revoke.variables === invitation.id} onClick={() => void runAction(() => revoke.mutateAsync(invitation.id), "دعوت لغو شد")}>
                  لغو
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SettingsPanel({
  orgId,
  isActive,
  initial,
  onDeleted,
}: {
  orgId: string;
  isActive: boolean;
  initial: OrganizationUpdateValues;
  onDeleted: () => void;
}) {
  const update = useUpdateOrganization(orgId);
  const activity = useChangeOrganizationActivity(orgId);
  const remove = useDeleteOrganization(orgId);
  const [formError, setFormError] = useState<string | null>(null);
  const [activityOpen, setActivityOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const form = useForm<OrganizationUpdateValues>({
    resolver: zodResolver(organizationUpdateSchema),
    values: initial,
  });

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form
        className="panel space-y-4 p-5"
        onSubmit={form.handleSubmit(async (values) => {
          setFormError(null);
          try {
            await update.mutateAsync(values);
            toastSuccess("اطلاعات سازمان ذخیره شد");
          } catch (error) {
            setFormError(getErrorMessage(error));
          }
        })}
        noValidate
      >
        <Field label="نام" htmlFor="edit-org-name" required error={form.formState.errors.orgName?.message}>
          <Input id="edit-org-name" maxLength={100} {...form.register("orgName")} />
        </Field>
        <Field label="نام لاتین" htmlFor="edit-org-latin" required error={form.formState.errors.secondOrgName?.message}>
          <Input id="edit-org-latin" dir="ltr" className="field-ltr" maxLength={120} {...form.register("secondOrgName")} />
        </Field>
        <Field label="توضیح" htmlFor="edit-org-description" required error={form.formState.errors.orgDescription?.message}>
          <Textarea id="edit-org-description" maxLength={400} {...form.register("orgDescription")} />
        </Field>
        {formError ? <InlineAlert>{formError}</InlineAlert> : null}
        <Button type="submit" loading={update.isPending}>ذخیره</Button>
      </form>

      <div className="space-y-3">
        <div className="panel p-4">
          <h3 className="text-[14px] font-medium">وضعیت سازمان</h3>
          <p className="mt-1 text-[12.5px] leading-6 text-muted">
            غیرفعال کردن فقط وقتی ممکن است که پروژهٔ در جریان یا در تعویق نداشته باشید.
          </p>
          <Button type="button" className="mt-3" variant="secondary" onClick={() => setActivityOpen(true)}>
            {isActive ? "غیرفعال کردن" : "فعال کردن"}
          </Button>
        </div>
        <div className="panel border-danger/25 p-4">
          <h3 className="text-[14px] font-medium text-danger">حذف سازمان</h3>
          <p className="mt-1 text-[12.5px] leading-6 text-muted">پروژه‌های باز باید اول تمام یا لغو شوند. حذف با رمز مالک انجام می‌شود.</p>
          <Button type="button" className="mt-3" variant="danger" onClick={() => setDeleteOpen(true)}>حذف</Button>
        </div>
      </div>

      <ConfirmDialog
        open={activityOpen}
        onOpenChange={setActivityOpen}
        title={isActive ? "غیرفعال کردن سازمان" : "فعال کردن سازمان"}
        description="رمز مالک برای این تغییر لازم است."
        confirmLabel="تأیید"
        requirePassword
        loading={activity.isPending}
        onConfirm={async (password) => {
          await activity.mutateAsync({ ownerPassword: password, isActive: !isActive });
          toastSuccess(isActive ? "سازمان غیرفعال شد" : "سازمان فعال شد");
          setActivityOpen(false);
        }}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="حذف سازمان"
        description="این کار سازمان، پروژه‌ها و تسک‌های آن را از فهرست حذف می‌کند."
        confirmLabel="حذف سازمان"
        destructive
        requirePassword
        loading={remove.isPending}
        onConfirm={async (password) => {
          await remove.mutateAsync(password);
          toastSuccess("سازمان حذف شد");
          setDeleteOpen(false);
          onDeleted();
        }}
      />
    </div>
  );
}

function LeaveBox({ orgId, onLeft }: { orgId: string; onLeft: () => void }) {
  const [open, setOpen] = useState(false);
  const leave = useLeaveOrganization(orgId);
  return (
    <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="text-[14px] font-medium">ترک سازمان</h3>
        <p className="text-[12.5px] text-muted">مالک نمی‌تواند سازمان را ترک کند.</p>
      </div>
      <Button type="button" variant="danger" onClick={() => setOpen(true)}>ترک سازمان</Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="ترک سازمان"
        description="دسترسی شما به پروژه‌ها و تسک‌های این سازمان قطع می‌شود."
        confirmLabel="ترک"
        destructive
        loading={leave.isPending}
        onConfirm={async () => {
          await leave.mutateAsync();
          toastSuccess("از سازمان خارج شدید");
          setOpen(false);
          onLeft();
        }}
      />
    </div>
  );
}
