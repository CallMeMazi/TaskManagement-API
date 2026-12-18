import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, CalendarDays, CheckCircle2, Clock3, FolderKanban, ListTodo, Users } from "lucide-react";
import type { EChartsOption } from "echarts";
import type { Dashboard } from "../../types/api";
import { projectStatusMeta, taskPriorityMeta, taskStatusMeta } from "../../lib/labels";
import {
  deadlineClass,
  describeDeadline,
  faNum,
  formatDate,
  formatRelativeTime,
  fullName,
  percent,
} from "../../lib/utils";
import { Chart, chartPalette } from "../ui/Chart";
import { FadeItem, Stagger } from "../ui/Motion";
import { StatCard } from "../ui/StatCard";
import { Section } from "../ui/Section";
import { Button } from "../ui/Button";
import { MetaBadge } from "../ui/MetaBadge";
import { ProgressBar } from "../ui/Progress";

export default function DashboardView({
  data,
  orgName,
  firstName,
}: {
  data: Dashboard;
  orgName: string;
  firstName: string;
}) {
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const hello = hour < 12 ? "صبح بخیر" : hour < 18 ? "روز بخیر" : "عصر بخیر";
  const other = Math.max(0, data.totalTasks - data.inProgressTasks - data.finishedTasks - data.canceledTasks);
  const mix = [
    { label: "در حال انجام", value: data.inProgressTasks, color: chartPalette.info },
    { label: "تکمیل‌شده", value: data.finishedTasks, color: chartPalette.success },
    { label: "لغوشده", value: data.canceledTasks, color: chartPalette.danger },
    { label: "سایر", value: other, color: chartPalette.warning },
  ].filter((item) => item.value > 0);
  const completion = data.totalTasks === 0 ? 0 : Math.round((data.finishedTasks / data.totalTasks) * 100);

  return (
    <div className="space-y-6 lg:space-y-8">
      <Stagger>
        <FadeItem>
        <section className="hero-panel panel px-5 py-6 sm:px-7 sm:py-7">
          <div
            className="pointer-events-none absolute -top-24 end-0 size-[22rem] rounded-full bg-brand/15 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-28 start-10 size-[18rem] rounded-full bg-accent/10 blur-3xl"
            aria-hidden
          />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[11px] font-medium text-brand-bright">
                <span className="size-1.5 rounded-full bg-brand-bright" />
                {orgName}
              </p>
              <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-ink sm:text-[34px]">
                {hello}، {firstName}
              </h1>
              <p className="mt-2 max-w-xl text-[13.5px] leading-7 text-muted">
                امروز {formatDate(new Date())}. {faNum(data.memberCount)} عضو و {faNum(data.activeProjects)} پروژه فعال در این مدار هستند.
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-[12px] text-faint">
                <span className="chip">
                  <CalendarDays className="size-3.5" aria-hidden />
                  {faNum(data.upcomingDeadlines.length)} مهلت نزدیک
                </span>
                <span className="chip">
                  <Users className="size-3.5" aria-hidden />
                  {faNum(data.myOpenTasks)} تسک روی شما
                </span>
                <span className="chip">
                  تکمیل سازمان {faNum(completion)}٪
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => navigate("/projects")}>
                پروژه‌ها
              </Button>
              <Button onClick={() => navigate("/tasks")}>تسک‌های من</Button>
            </div>
          </div>
        </section>
        </FadeItem>
      </Stagger>

      <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={ListTodo}
          label="کل تسک‌ها"
          value={data.totalTasks}
          hint={`${faNum(data.totalProjects)} پروژه در سازمان`}
        />
        <StatCard
          icon={Clock3}
          label="در حال انجام"
          value={data.inProgressTasks}
          hint={`${faNum(data.myOpenTasks)} مورد روی شما`}
          tone="text-info"
          iconClass="border-info/25 bg-info/10"
          accent="bg-gradient-to-l from-transparent via-info/50 to-transparent"
          to="/tasks"
        />
        <StatCard
          icon={CheckCircle2}
          label="تکمیل‌شده"
          value={data.finishedTasks}
          hint={`${faNum(data.finishedProjects)} پروژه پایان‌یافته`}
          tone="text-success"
          iconClass="border-success/25 bg-success/10"
          accent="bg-gradient-to-l from-transparent via-success/45 to-transparent"
        />
        <StatCard
          icon={AlertTriangle}
          label="عقب‌افتاده"
          value={data.overdueTasks}
          hint="مهلت گذشته و هنوز باز"
          tone="text-danger"
          iconClass="border-danger/25 bg-danger/10"
          accent="bg-gradient-to-l from-transparent via-danger/50 to-transparent"
        />
      </Stagger>

      <Stagger className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
        <FadeItem>
          <Section title="پیشرفت پروژه‌ها" description="وضعیت تکمیل پروژه‌های همین سازمان" action={<Link to="/projects" className="link text-[12px]">همه پروژه‌ها</Link>}>
            {data.projects.length === 0 ? (
              <EmptyChart message="پروژه‌ای برای نمایش پیشرفت نیست." />
            ) : (
              <Chart option={projectProgressOption(data)} height={Math.max(240, data.projects.length * 44)} />
            )}
          </Section>
        </FadeItem>
        <FadeItem>
          <Section title="ترکیب وضعیت تسک‌ها" description="توزیع کارهای سازمان">
            {mix.length === 0 ? (
              <EmptyChart message="هنوز تسکی ثبت نشده." />
            ) : (
              <Chart option={taskMixOption(mix, data.totalTasks)} height={280} />
            )}
          </Section>
        </FadeItem>
      </Stagger>

      <Stagger className="grid gap-4 xl:grid-cols-2">
        <FadeItem>
          <Section
            title="مهلت‌های نزدیک"
            description="کارهایی که باید زودتر بسته شوند"
            action={
              <Link to="/tasks" className="link text-[12px]">
                تسک‌های من
              </Link>
            }
          >
            {data.upcomingDeadlines.length === 0 ? (
              <p className="py-10 text-center text-[13px] text-faint">مهلت نزدیکی در این سازمان نیست.</p>
            ) : (
              <ol className="relative space-y-1 ps-4">
                <span className="absolute inset-y-2 start-[5px] w-px bg-line" aria-hidden />
                {data.upcomingDeadlines.map((item) => {
                  const deadline = describeDeadline(item.taskDeadline);
                  return (
                    <li key={item.id}>
                      <Link
                        to={`/projects/${item.projectId}?task=${item.id}`}
                        className="group relative flex items-center gap-3 rounded-2xl px-3 py-3 transition hover:bg-raised/50"
                      >
                        <span
                          className={`absolute start-[-13px] top-1/2 size-2.5 -translate-y-1/2 rounded-full ring-4 ring-surface ${taskPriorityMeta[item.priority].dot}`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-medium text-ink">{item.taskName}</span>
                          <span className="mt-0.5 block truncate text-[11.5px] text-faint">{item.projectName}</span>
                        </span>
                        <MetaBadge meta={taskStatusMeta[item.status]} />
                        <span className={`hidden shrink-0 text-[12px] sm:inline ${deadlineClass(deadline.tone)}`}>
                          {deadline.label}
                        </span>
                        <ArrowLeft className="size-3.5 text-faint opacity-0 transition group-hover:opacity-100 rtl:-scale-x-100" aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </Section>
        </FadeItem>

        <FadeItem>
          <Section title="بار کاری اعضا" description="تسک باز در برابر کار تمام‌شده">
            {data.workload.length === 0 ? (
              <EmptyChart message="هنوز تخصیصی ثبت نشده." />
            ) : (
              <Chart option={workloadOption(data)} height={Math.max(240, data.workload.length * 42)} />
            )}
          </Section>
        </FadeItem>
      </Stagger>

      <Stagger className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
        <FadeItem>
          <Section title="پروژه‌های سازمان" action={<Link to="/projects" className="link text-[12px]">مشاهده</Link>}>
            {data.projects.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-faint">پروژه‌ای در این سازمان نیست.</p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {data.projects.map((project) => (
                  <li key={project.id}>
                    <Link to={`/projects/${project.id}`} className="block rounded-2xl border border-line/70 bg-elevated/40 p-4 transition hover:border-brand/25 hover:bg-raised/50">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="truncate text-[13.5px] font-medium text-ink">{project.projName}</span>
                        <MetaBadge meta={projectStatusMeta[project.status]} />
                      </div>
                      <ProgressBar value={project.projProgress} label={`پیشرفت ${project.projName}`} />
                      <p className="mt-2 text-[11px] text-faint">
                        {faNum(percent(project.projProgress))}٪ · {faNum(project.finishedTaskCount)} از {faNum(project.taskCount)} تسک
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </FadeItem>

        <FadeItem>
          <Section title="فعالیت اخیر">
            {data.recentTasks.length === 0 ? (
              <p className="py-8 text-center text-[13px] text-faint">هنوز تغییری ثبت نشده.</p>
            ) : (
              <ul className="space-y-1">
                {data.recentTasks.slice(0, 7).map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/projects/${item.projectId}?task=${item.id}`}
                      className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-raised/50"
                    >
                      <span className={`size-2 shrink-0 rounded-full ${taskStatusMeta[item.status].dot}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] text-ink">{item.taskName}</span>
                        <span className="block truncate text-[11px] text-faint">{item.projectName}</span>
                      </span>
                      <span className="shrink-0 text-[11px] text-faint">{formatRelativeTime(item.updatedAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </FadeItem>
      </Stagger>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="grid min-h-[14rem] place-items-center">
      <p className="flex items-center gap-2 text-[13px] text-faint">
        <FolderKanban className="size-4" aria-hidden />
        {message}
      </p>
    </div>
  );
}

function taskMixOption(mix: { label: string; value: number; color: string }[], total: number): EChartsOption {
  return {
    tooltip: {
      trigger: "item",
      formatter: (params) => {
        const item = params as { name: string; value: number; percent?: number };
        return `${item.name}<br/>${faNum(item.value)} تسک · ${faNum(Math.round(item.percent ?? 0))}٪`;
      },
    },
    legend: {
      bottom: 0,
      icon: "circle",
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: "#9aa2b5", fontSize: 11, fontFamily: "Vazirmatn Variable, Vazirmatn, sans-serif" },
    },
    series: [
      {
        type: "pie",
        radius: ["58%", "78%"],
        center: ["50%", "44%"],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 10,
          borderColor: "#0b0d12",
          borderWidth: 3,
        },
        label: {
          show: true,
          position: "center",
          formatter: () => `{count|${faNum(total)}}\n{caption|کل تسک‌ها}`,
          rich: {
            count: { fontSize: 26, fontWeight: 600, color: "#f2f4f9", lineHeight: 32, fontFamily: "Vazirmatn Variable, Vazirmatn, sans-serif" },
            caption: { fontSize: 11, color: "#6a7285", lineHeight: 20, fontFamily: "Vazirmatn Variable, Vazirmatn, sans-serif" },
          },
        },
        emphasis: { scaleSize: 6 },
        data: mix.map((item) => ({ name: item.label, value: item.value, itemStyle: { color: item.color } })),
      },
    ],
  };
}

function projectProgressOption(data: Dashboard): EChartsOption {
  const projects = [...data.projects].slice(0, 8).reverse();
  return {
    grid: { top: 8, right: 16, bottom: 8, left: 8, containLabel: true },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params) => {
        const items = params as { name: string; value: number }[];
        const item = Array.isArray(items) ? items[0] : items;
        return `${item.name}<br/>پیشرفت ${faNum(item.value)}٪`;
      },
    },
    xAxis: {
      type: "value",
      max: 100,
      axisLabel: { formatter: (value: number) => faNum(value), color: "#6a7285" },
      splitLine: { lineStyle: { color: "#1f2430" } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: "category",
      data: projects.map((project) => project.projName),
      axisLabel: { color: "#9aa2b5", fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: "bar",
        data: projects.map((project) => project.projProgress),
        barWidth: 12,
        itemStyle: {
          borderRadius: [0, 8, 8, 0],
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 1,
            y2: 0,
            colorStops: [
              { offset: 0, color: chartPalette.brandDeep },
              { offset: 1, color: chartPalette.brandBright },
            ],
          },
        },
      },
    ],
  };
}

function workloadOption(data: Dashboard): EChartsOption {
  const people = [...data.workload].slice(0, 8).reverse();
  return {
    grid: { top: 28, right: 12, bottom: 8, left: 8, containLabel: true },
    legend: {
      top: 0,
      right: 0,
      icon: "roundRect",
      itemWidth: 10,
      itemHeight: 8,
      textStyle: { color: "#9aa2b5", fontSize: 11 },
    },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params) => {
        const items = params as { seriesName: string; value: number; name: string }[];
        if (!Array.isArray(items) || items.length === 0) return "";
        const lines = items.map((item) => `${item.seriesName}: ${faNum(item.value)}`);
        return `${items[0].name}<br/>${lines.join("<br/>")}`;
      },
    },
    xAxis: {
      type: "value",
      minInterval: 1,
      axisLabel: { formatter: (value: number) => faNum(value), color: "#6a7285" },
      splitLine: { lineStyle: { color: "#1f2430" } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: "category",
      data: people.map((person) => fullName(person)),
      axisLabel: { color: "#9aa2b5", fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        name: "باز",
        type: "bar",
        stack: "load",
        barWidth: 12,
        data: people.map((person) => person.openTasks),
        itemStyle: { color: chartPalette.info, borderRadius: [0, 0, 0, 0] },
      },
      {
        name: "تمام‌شده",
        type: "bar",
        stack: "load",
        data: people.map((person) => person.finishedTasks),
        itemStyle: { color: chartPalette.success, borderRadius: [0, 8, 8, 0] },
      },
    ],
  };
}
