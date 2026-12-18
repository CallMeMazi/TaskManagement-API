import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../auth/AuthProvider";
import { tokenStore } from "../lib/api";
import { getErrorMessage } from "../lib/api";
import {
  passwordChangeSchema,
  profileSchema,
  type PasswordChangeValues,
  type ProfileValues,
} from "../lib/schemas";
import { useChangePassword, useDeleteAccount, useRevokeOtherSessions, useRevokeSession, useSessions, useUpdateProfile } from "../features/users";
import { describeUserAgent, faNum, formatDateTime } from "../lib/utils";
import { toastError, toastSuccess } from "../lib/feedback";
import { usePageTitle } from "../hooks/usePageTitle";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Field, Input, PasswordInput } from "../components/ui/Field";
import { InlineAlert } from "../components/ui/InlineAlert";
import { ConfirmDialog } from "../components/ui/Dialog";
import { ErrorState, ListSkeleton, PageSkeleton } from "../components/ui/States";

export function SettingsPage() {
  usePageTitle("تنظیمات");
  const { user, refreshUser, endLocalSession } = useAuth();
  const navigate = useNavigate();
  const sessions = useSessions();
  const revokeSession = useRevokeSession();
  const revokeOthers = useRevokeOtherSessions();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const deleteAccount = useDeleteAccount();
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deviceId = tokenStore.deviceId();

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: user
      ? { firstName: user.firstName, lastName: user.lastName, email: user.email }
      : undefined,
  });
  const passwordForm = useForm<PasswordChangeValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
  });

  if (!user) return <PageSkeleton />;

  return (
    <div className="space-y-8">
      <PageHeader
        title="حساب"
        description={`${user.firstName} ${user.lastName} · ${faNum(user.points)} امتیاز · آخرین ورود ${formatDateTime(user.lastLoginDate)}`}
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <form
          className="panel space-y-4 p-5"
          noValidate
          onSubmit={profileForm.handleSubmit(async (values) => {
            setProfileError(null);
            try {
              await updateProfile.mutateAsync(values);
              await refreshUser();
              toastSuccess("پروفایل ذخیره شد");
            } catch (error) {
              setProfileError(getErrorMessage(error));
            }
          })}
        >
          <h2 className="text-[15px] font-semibold">مشخصات</h2>
          <p className="text-[12px] text-faint" dir="ltr">{user.mobileNumber}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="نام" htmlFor="profile-first" required error={profileForm.formState.errors.firstName?.message}>
              <Input id="profile-first" {...profileForm.register("firstName")} />
            </Field>
            <Field label="نام خانوادگی" htmlFor="profile-last" required error={profileForm.formState.errors.lastName?.message}>
              <Input id="profile-last" {...profileForm.register("lastName")} />
            </Field>
          </div>
          <Field label="ایمیل" htmlFor="profile-email" required error={profileForm.formState.errors.email?.message}>
            <Input id="profile-email" dir="ltr" className="field-ltr" type="email" {...profileForm.register("email")} />
          </Field>
          {profileError ? <InlineAlert>{profileError}</InlineAlert> : null}
          <Button type="submit" loading={updateProfile.isPending}>ذخیره</Button>
        </form>

        <form
          className="panel space-y-4 p-5"
          noValidate
          onSubmit={passwordForm.handleSubmit(async (values) => {
            setPasswordError(null);
            try {
              await changePassword.mutateAsync(values);
              passwordForm.reset();
              toastSuccess("رمز عبور تغییر کرد", "نشست‌های دیگر این حساب بسته شدند.");
            } catch (error) {
              setPasswordError(getErrorMessage(error));
            }
          })}
        >
          <h2 className="text-[15px] font-semibold">رمز عبور</h2>
          <Field label="رمز فعلی" htmlFor="old-password" required error={passwordForm.formState.errors.oldPassword?.message}>
            <PasswordInput id="old-password" dir="ltr" className="field-ltr" autoComplete="current-password" {...passwordForm.register("oldPassword")} />
          </Field>
          <Field label="رمز جدید" htmlFor="new-password" required error={passwordForm.formState.errors.newPassword?.message}>
            <PasswordInput id="new-password" dir="ltr" className="field-ltr" autoComplete="new-password" {...passwordForm.register("newPassword")} />
          </Field>
          <Field label="تکرار رمز جدید" htmlFor="confirm-password" required error={passwordForm.formState.errors.confirmPassword?.message}>
            <PasswordInput id="confirm-password" dir="ltr" className="field-ltr" autoComplete="new-password" {...passwordForm.register("confirmPassword")} />
          </Field>
          {passwordError ? <InlineAlert>{passwordError}</InlineAlert> : null}
          <Button type="submit" loading={changePassword.isPending}>تغییر رمز</Button>
        </form>
      </section>

      <section className="panel p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold">نشست‌ها</h2>
            <p className="mt-1 text-[12.5px] text-muted">حداکثر سه نشست فعال. بستن این دستگاه شما را خارج می‌کند.</p>
          </div>
          <Button type="button" variant="secondary" size="sm" loading={revokeOthers.isPending} onClick={() => void revokeOthers.mutateAsync().then(() => toastSuccess("نشست‌های دیگر بسته شدند")).catch(toastError)}>
            بستن بقیه نشست‌ها
          </Button>
        </div>
        {sessions.isLoading ? (
          <ListSkeleton rows={2} />
        ) : sessions.isError ? (
          <ErrorState error={sessions.error} onRetry={() => void sessions.refetch()} />
        ) : (
          <ul className="space-y-2">
            {(sessions.data ?? []).map((session) => {
              const current = session.deviceId === deviceId;
              return (
                <li key={session.id} className="flex flex-col gap-3 rounded-xl border border-line/80 px-4 py-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] text-ink">
                      {current ? "این دستگاه" : describeUserAgent(session.userAgent)}
                      {current ? <span className="ms-2 text-brand-bright">فعال</span> : null}
                    </p>
                    <p className="mt-1 truncate text-[11.5px] text-faint" dir="ltr">
                      {session.userIp} · {session.userAgent}
                    </p>
                    <p className="mt-1 text-[11px] text-faint">آخرین استفاده {formatDateTime(session.lastUsedAt)}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    loading={revokeSession.isPending && revokeSession.variables === session.deviceId}
                    onClick={() =>
                      void revokeSession.mutateAsync(session.deviceId).then(() => {
                        if (current) {
                          endLocalSession();
                          navigate("/login", { replace: true });
                          return;
                        }
                        toastSuccess("نشست بسته شد");
                      }).catch(toastError)
                    }
                  >
                    بستن
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="panel border-danger/25 p-5">
        <h2 className="text-[15px] font-semibold text-danger">حذف حساب</h2>
        <p className="mt-1 max-w-xl text-[12.5px] leading-6 text-muted">
          حساب، نشست‌ها و دسترسی‌ها حذف می‌شوند. اگر مالک سازمانی باشید، اول باید تکلیف آن سازمان مشخص شود.
        </p>
        <Button type="button" className="mt-4" variant="danger" onClick={() => setDeleteOpen(true)}>
          حذف حساب
        </Button>
        <ConfirmDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          title="حذف حساب"
          description="این کار با رمز فعلی انجام می‌شود و قابل بازگشت از این صفحه نیست."
          confirmLabel="حذف حساب"
          destructive
          requirePassword
          loading={deleteAccount.isPending}
          onConfirm={async (password) => {
            await deleteAccount.mutateAsync(password);
            endLocalSession();
            toastSuccess("حساب حذف شد");
            navigate("/login", { replace: true });
          }}
        />
      </section>
    </div>
  );
}
