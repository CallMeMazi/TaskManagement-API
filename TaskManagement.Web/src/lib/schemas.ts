import { z } from "zod";

export const mobileSchema = z
  .string()
  .regex(/^09\d{9}$/, "شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.");

export const passwordSchema = z
  .string()
  .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد.")
  .max(256, "رمز عبور نمی‌تواند بیشتر از ۲۵۶ کاراکتر باشد.");

const personName = (label: string) =>
  z.string().trim().min(1, `${label} را وارد کنید.`).max(50, `${label} نمی‌تواند بیشتر از ۵۰ کاراکتر باشد.`);

export const emailSchema = z
  .string()
  .trim()
  .max(254, "ایمیل طولانی است.")
  .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "ایمیل معتبر نیست.");

export const loginSchema = z.object({
  mobileNumber: mobileSchema,
  password: passwordSchema,
});

export const registerSchema = z
  .object({
    firstName: personName("نام"),
    lastName: personName("نام خانوادگی"),
    mobileNumber: mobileSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "تکرار رمز عبور را وارد کنید."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    error: "رمز عبور و تکرار آن یکسان نیست.",
  });

export const profileSchema = z.object({
  firstName: personName("نام"),
  lastName: personName("نام خانوادگی"),
  email: emailSchema,
});

export const passwordChangeSchema = z
  .object({
    oldPassword: passwordSchema,
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "تکرار رمز جدید را وارد کنید."),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    error: "رمز جدید و تکرار آن یکسان نیست.",
  })
  .refine((value) => value.oldPassword !== value.newPassword, {
    path: ["newPassword"],
    error: "رمز جدید باید با رمز فعلی متفاوت باشد.",
  });

export const organizationSchema = z.object({
  orgName: z.string().trim().min(1, "نام سازمان را وارد کنید.").max(100, "نام سازمان نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد."),
  secondOrgName: z
    .string()
    .trim()
    .min(1, "نام لاتین را وارد کنید.")
    .max(120, "نام لاتین نمی‌تواند بیشتر از ۱۲۰ کاراکتر باشد."),
  orgDescription: z
    .string()
    .trim()
    .min(1, "توضیحات را وارد کنید.")
    .max(400, "توضیحات نمی‌تواند بیشتر از ۴۰۰ کاراکتر باشد."),
  maxUser: z
    .number({ error: "ظرفیت اعضا را وارد کنید." })
    .int("ظرفیت باید عدد صحیح باشد.")
    .min(6, "ظرفیت باید بیشتر از ۵ نفر باشد.")
    .max(50, "ظرفیت نمی‌تواند بیشتر از ۵۰ نفر باشد."),
});

export const organizationUpdateSchema = organizationSchema.omit({ maxUser: true });

const projectObjectSchema = z.object({
  projName: z.string().trim().min(1, "نام پروژه را وارد کنید.").max(50, "نام پروژه نمی‌تواند بیشتر از ۵۰ کاراکتر باشد."),
  projDescription: z
    .string()
    .trim()
    .min(1, "توضیحات را وارد کنید.")
    .max(300, "توضیحات نمی‌تواند بیشتر از ۳۰۰ کاراکتر باشد."),
  maxUser: z
    .number({ error: "ظرفیت اعضا را وارد کنید." })
    .int("ظرفیت باید عدد صحیح باشد.")
    .min(4, "حداقل اعضای پروژه ۴ نفر است.")
    .max(50, "ظرفیت اعضا نمی‌تواند بیشتر از ۵۰ نفر باشد."),
  maxTask: z
    .number({ error: "سقف تسک را وارد کنید." })
    .int("سقف تسک باید عدد صحیح باشد.")
    .min(4, "حداقل سقف تسک ۴ است.")
    .max(100, "سقف تسک نمی‌تواند بیشتر از ۱۰۰ باشد."),
  userIds: z.array(z.string()),
});

export const projectSchema = projectObjectSchema.refine((value) => value.userIds.length <= Math.max(0, value.maxUser - 1), {
  path: ["userIds"],
  error: "تعداد افراد، با احتساب شما، از ظرفیت پروژه بیشتر است.",
});

export const projectUpdateSchema = projectObjectSchema.pick({ projName: true, projDescription: true });

export const taskSchema = z
  .object({
    taskName: z.string().trim().min(1, "نام تسک را وارد کنید.").max(50, "نام تسک نمی‌تواند بیشتر از ۵۰ کاراکتر باشد."),
    taskDescription: z
      .string()
      .trim()
      .min(1, "توضیحات را وارد کنید.")
      .max(150, "توضیحات نمی‌تواند بیشتر از ۱۵۰ کاراکتر باشد."),
    taskDeadLine: z.string().min(1, "مهلت را مشخص کنید."),
    taskType: z.enum(["0", "1"]),
    priority: z.enum(["1", "2", "3", "4"]),
    userIds: z.array(z.string()).min(1, "حداقل یک مسئول انتخاب کنید."),
  })
  .superRefine((value, ctx) => {
    const deadline = new Date(value.taskDeadLine);
    if (Number.isNaN(deadline.getTime()) || deadline.getTime() <= Date.now()) {
      ctx.addIssue({
        code: "custom",
        path: ["taskDeadLine"],
        message: "مهلت باید زمانی در آینده باشد.",
      });
    }
    if (value.taskType === "0" && value.userIds.length !== 1) {
      ctx.addIssue({
        code: "custom",
        path: ["userIds"],
        message: "تسک منفرد باید دقیقاً یک مسئول داشته باشد.",
      });
    }
    if (value.taskType === "1" && value.userIds.length > 5) {
      ctx.addIssue({
        code: "custom",
        path: ["userIds"],
        message: "تسک گروهی را نمی‌توان به بیشتر از ۵ نفر سپرد.",
      });
    }
  });

export const taskEditSchema = z
  .object({
    taskName: z.string().trim().min(1, "نام تسک را وارد کنید.").max(50, "نام تسک نمی‌تواند بیشتر از ۵۰ کاراکتر باشد."),
    taskDescription: z
      .string()
      .trim()
      .min(1, "توضیحات را وارد کنید.")
      .max(150, "توضیحات نمی‌تواند بیشتر از ۱۵۰ کاراکتر باشد."),
    taskDeadLine: z.string().min(1, "مهلت را مشخص کنید."),
  })
  .superRefine((value, ctx) => {
    const deadline = new Date(value.taskDeadLine);
    if (Number.isNaN(deadline.getTime()) || deadline.getTime() <= Date.now()) {
      ctx.addIssue({
        code: "custom",
        path: ["taskDeadLine"],
        message: "مهلت باید زمانی در آینده باشد.",
      });
    }
  });

export const workNoteSchema = z.object({
  taskInfoDescription: z
    .string()
    .trim()
    .min(6, "گزارش کار باید حداقل ۶ کاراکتر باشد.")
    .max(200, "گزارش کار نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد."),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type PasswordChangeValues = z.infer<typeof passwordChangeSchema>;
export type OrganizationValues = z.infer<typeof organizationSchema>;
export type OrganizationUpdateValues = z.infer<typeof organizationUpdateSchema>;
export type ProjectValues = z.infer<typeof projectSchema>;
export type ProjectUpdateValues = z.infer<typeof projectUpdateSchema>;
export type TaskValues = z.infer<typeof taskSchema>;
export type TaskEditValues = z.infer<typeof taskEditSchema>;
export type WorkNoteValues = z.infer<typeof workNoteSchema>;
