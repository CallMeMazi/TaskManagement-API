import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../../auth/AuthProvider";
import { getErrorMessage } from "../../lib/api";
import { registerSchema, type RegisterValues } from "../../lib/schemas";
import { usePageTitle } from "../../hooks/usePageTitle";
import { BrandMark } from "../../components/brand/BrandMark";
import { AuthFrame } from "../../components/routing/guards";
import { Button } from "../../components/ui/Button";
import { Field, Input, PasswordInput } from "../../components/ui/Field";
import { InlineAlert } from "../../components/ui/InlineAlert";

export function RegisterPage() {
  usePageTitle("ساخت حساب");
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      mobileNumber: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterValues) {
    setFormError(null);
    try {
      await registerAccount(values);
      navigate("/", { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  const errors = form.formState.errors;

  return (
    <AuthFrame>
      <div className="mb-7 flex items-center gap-3 lg:hidden">
        <BrandMark size="sm" />
        <p className="font-semibold">مدار</p>
      </div>
      <h2 className="text-[24px] font-semibold tracking-tight">ساخت حساب</h2>
      <p className="mt-2 text-[13px] leading-6 text-muted">
        بعد از ثبت‌نام، یک نشست برای همین دستگاه ساخته می‌شود. هر حساب حداکثر سه نشست فعال دارد.
      </p>

      <form className="mt-7 space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="نام" htmlFor="firstName" required error={errors.firstName?.message}>
            <Input id="firstName" autoComplete="given-name" aria-invalid={Boolean(errors.firstName)} {...form.register("firstName")} />
          </Field>
          <Field label="نام خانوادگی" htmlFor="lastName" required error={errors.lastName?.message}>
            <Input id="lastName" autoComplete="family-name" aria-invalid={Boolean(errors.lastName)} {...form.register("lastName")} />
          </Field>
        </div>
        <Field label="شماره موبایل" htmlFor="mobile" required error={errors.mobileNumber?.message}>
          <Input
            id="mobile"
            dir="ltr"
            className="field-ltr"
            inputMode="numeric"
            autoComplete="username"
            placeholder="09123456789"
            aria-invalid={Boolean(errors.mobileNumber)}
            {...form.register("mobileNumber")}
          />
        </Field>
        <Field label="ایمیل" htmlFor="email" required error={errors.email?.message}>
          <Input
            id="email"
            dir="ltr"
            className="field-ltr"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...form.register("email")}
          />
        </Field>
        <Field label="رمز عبور" htmlFor="password" required error={errors.password?.message} hint="حداقل ۸ کاراکتر">
          <PasswordInput
            id="password"
            dir="ltr"
            className="field-ltr"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...form.register("password")}
          />
        </Field>
        <Field label="تکرار رمز عبور" htmlFor="confirm" required error={errors.confirmPassword?.message}>
          <PasswordInput
            id="confirm"
            dir="ltr"
            className="field-ltr"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...form.register("confirmPassword")}
          />
        </Field>
        {formError ? <InlineAlert>{formError}</InlineAlert> : null}
        <Button type="submit" className="w-full" loading={form.formState.isSubmitting}>
          ساخت حساب و ورود
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted">
        حساب دارید؟{" "}
        <Link to="/login" className="link">
          ورود
        </Link>
      </p>
    </AuthFrame>
  );
}
