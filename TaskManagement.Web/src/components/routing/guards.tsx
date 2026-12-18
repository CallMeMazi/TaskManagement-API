import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "../../auth/AuthProvider";
import { BrandMark } from "../brand/BrandMark";
import { ErrorState } from "../ui/States";
import { fadeUp } from "../../lib/motion";

export function BootScreen() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-4">
        <BrandMark size="lg" className="animate-pulse-soft" />
        <p className="text-[13px] text-muted">در حال آماده‌سازی فضای کار…</p>
      </div>
    </div>
  );
}

export function RequireAuth() {
  const { status, retrySession } = useAuth();
  const location = useLocation();

  if (status === "loading") return <BootScreen />;
  if (status === "error") {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <ErrorState
          title="ورود به فضای کار ممکن نشد"
          error={new Error("پروفایل بارگذاری نشد. اتصال را بررسی کنید.")}
          onRetry={retrySession}
        />
      </div>
    );
  }
  if (status === "anonymous") {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  return <Outlet />;
}

export function GuestOnly() {
  const { status } = useAuth();
  if (status === "loading") return <BootScreen />;
  if (status === "authenticated") return <Navigate to="/" replace />;
  return <Outlet />;
}

export function AuthFrame({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden border-e border-white/[0.05] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -top-24 end-0 size-[28rem] rounded-full bg-brand/20 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute bottom-0 start-0 size-[22rem] rounded-full bg-accent/10 blur-3xl" aria-hidden />
        <div className="flex items-center gap-3">
          <BrandMark />
          <div>
            <p className="text-[15px] font-semibold tracking-tight">مدار</p>
            <p className="text-[11px] text-faint">فضای کار تیمی</p>
          </div>
        </div>

        <motion.div
          className="relative max-w-md"
          variants={fadeUp}
          initial={reduce ? false : "hidden"}
          animate="show"
        >
          <div
            className="pointer-events-none absolute -top-24 start-10 size-56 rounded-full border border-brand/20"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -top-10 start-24 size-36 rounded-full border border-accent/15"
            aria-hidden
          />
          <p className="mb-4 text-[12px] font-medium text-brand-bright">برای تیم‌هایی که ابزار شلوغ نمی‌خواهند</p>
          <h1 className="text-gradient text-4xl leading-[1.35] font-semibold tracking-tight xl:text-5xl">
            کارِ تیم،
            <br />
            در یک مدار.
          </h1>
          <p className="mt-5 max-w-sm text-[13.5px] leading-7 text-muted">
            سازمان، پروژه و تسک را با همان قواعدی که در سیستم ثبت شده اداره کنید. بدون دادهٔ نمایشی، بدون میانبر.
          </p>
          <ul className="mt-8 space-y-3 text-[13px] text-muted">
            <li className="flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-brand" />
              نقش مالک، ادمین و عضو همان‌طور که سرور اعمال می‌کند
            </li>
            <li className="flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-accent" />
              پیشرفت، مهلت و وضعیت تسک روی دادهٔ واقعی
            </li>
            <li className="flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-warning" />
              حداکثر سه نشست فعال برای هر حساب
            </li>
          </ul>
        </motion.div>

        <p className="text-[11px] text-faint">نشست این دستگاه جدا از دستگاه‌های دیگر نگه داشته می‌شود.</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <motion.div
          className="surface-glow panel w-full max-w-[440px] p-7 sm:p-8"
          variants={fadeUp}
          initial={reduce ? false : "hidden"}
          animate="show"
        >
          {children}
        </motion.div>
      </section>
    </div>
  );
}
