import { faNum, percent } from "../../lib/utils";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export function Donut({
  segments,
  size = 168,
  thickness = 14,
  centerLabel,
}: {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offsetAccumulator = 0;

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" role="img" aria-label="توزیع وضعیت تسک‌ها">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={thickness}
          className="stroke-line/70"
        />
        {total > 0
          ? segments.map((segment) => {
              const value = percent((segment.value / total) * 100);
              const dash = Math.max(0, (value / 100) * circumference - 4);
              const offset = (offsetAccumulator / 100) * circumference;
              offsetAccumulator += value;

              return (
                <circle
                  key={segment.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  strokeWidth={thickness}
                  strokeLinecap="round"
                  stroke={segment.color}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                  className="transition-all duration-700 ease-out"
                />
              );
            })
          : null}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="text-[26px] font-semibold leading-none text-ink tabular-nums">{faNum(total)}</span>
        <span className="mt-1.5 text-[10.5px] text-faint">{centerLabel ?? "کل تسک‌ها"}</span>
      </div>
    </div>
  );
}
