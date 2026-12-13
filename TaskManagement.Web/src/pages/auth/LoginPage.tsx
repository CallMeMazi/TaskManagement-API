import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../auth/AuthProvider";
import { getErrorMessage } from "../../lib/api";
import { safeAppPath } from "../../lib/utils";
import { loginSchema, type LoginValues } from "../../lib/schemas";
import { usePageTitle } from "../../hooks/usePageTitle";
import { BrandMark } from "../../components/brand/BrandMark";
import { AuthFrame } from "../../components/routing/guards";
import { Button } from "../../components/ui/Button";
import { Field, Input, PasswordInput } from "../../components/ui/Field";
import { InlineAlert } from "../../components/ui/InlineAlert";

export function LoginPage() {
  usePageTitle("ورود");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { mobileNumber: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      await login(values);
      const from = (location.state as { from?: string } | null)?.from;
      navigate(safeAppPath(from), { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <AuthFrame>
      <div className="mb-7 flex items-center gap-3 lg:hidden">
        <BrandMark size="sm" />
        <p className="font-semibold">مدار</p>
      </div>
      <h2 className="text-[24px] font-semibold tracking-tight">ورود به فضای کار</h2>
      <p className="mt-2 text-[13px] leading-6 text-muted">با شماره موبایل همان حسابی که در سیستم ثبت شده وارد شوید.</p>

      <form className="mt-7 space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <Field label="شماره موبایل" htmlFor="mobile" required error={form.formState.errors.mobileNumber?.message}>
          <Input
            id="mobile"
            dir="ltr"
            className="field-ltr"
            inputMode="numeric"
            autoComplete="username"
            placeholder="09123456789"
            aria-invalid={Boolean(form.formState.errors.mobileNumber)}
            {...form.register("mobileNumber")}
          />
        </Field>
        <Field label="رمز عبور" htmlFor="password" required error={form.formState.errors.password?.message}>
          <PasswordInput
            id="password"
            dir="ltr"
            className="field-ltr"
            autoComplete="current-password"
            aria-invalid={Boolean(form.formState.errors.password)}
            {...form.register("password")}
          />
        </Field>
        {formError ? <InlineAlert>{formError}</InlineAlert> : null}
        <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
          ورود
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted">
        حساب ندارید؟{" "}
        <Link to="/register" className="link">
          ساخت حساب
        </Link>
      </p>
    </AuthFrame>
  );
}
