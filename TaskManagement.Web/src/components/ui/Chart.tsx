import { useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import ReactEChartsCore from "echarts-for-react/lib/core";
import * as echarts from "echarts/core";
import { BarChart, PieChart } from "echarts/charts";
import { GridComponent, LegendComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsOption } from "echarts";
import { cn } from "../../lib/utils";

echarts.use([BarChart, PieChart, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer]);

export const chartPalette = {
  brand: "#7f6bff",
  brandBright: "#a294ff",
  brandDeep: "#4f3fd6",
  accent: "#2dd4bf",
  success: "#3ddc97",
  warning: "#f5c453",
  danger: "#ff6b6b",
  info: "#5aa9ff",
  muted: "#6a7285",
  line: "#1f2430",
  elevated: "#10131a",
  ink: "#f2f4f9",
};

export const chartFont = "Vazirmatn Variable, Vazirmatn, ui-sans-serif, sans-serif";

export function baseChartOption(reduceMotion: boolean): EChartsOption {
  return {
    backgroundColor: "transparent",
    animation: !reduceMotion,
    animationDuration: reduceMotion ? 0 : 720,
    animationEasing: "cubicOut",
    textStyle: {
      fontFamily: chartFont,
      color: "#9aa2b5",
    },
    tooltip: {
      backgroundColor: chartPalette.elevated,
      borderColor: "#2c3242",
      borderWidth: 1,
      padding: [10, 12],
      textStyle: {
        color: chartPalette.ink,
        fontFamily: chartFont,
        fontSize: 12,
      },
      extraCssText: "border-radius:12px;box-shadow:0 18px 40px -24px rgba(0,0,0,.7);",
    },
  };
}

export function Chart({
  option,
  height = 280,
  className,
}: {
  option: EChartsOption;
  height?: number | string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const merged = useMemo<EChartsOption>(
    () => ({
      ...baseChartOption(Boolean(reduceMotion)),
      ...option,
      tooltip: {
        ...baseChartOption(Boolean(reduceMotion)).tooltip,
        ...option.tooltip,
      },
    }),
    [option, reduceMotion],
  );

  return (
    <ReactEChartsCore
      echarts={echarts}
      option={merged}
      notMerge
      lazyUpdate
      opts={{ renderer: "canvas" }}
      style={{ height, width: "100%" }}
      className={cn("min-h-[12rem]", className)}
    />
  );
}
