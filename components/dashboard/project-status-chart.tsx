"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { STATUS_HEX } from "@/lib/status";

type ProjectStatusChartProps = {
  notStarted: number;
  inProgress: number;
  done: number;
  total: number;
};

// One shared home for these solid fills (see lib/status.ts) — fixed hex, not the
// oklch theme tokens, so the slices read identically in light and dark and echo
// the badge tints elsewhere: slate → amber → emerald.
const SEGMENTS = [
  { key: "notStarted", label: "Not started", color: STATUS_HEX.notStarted },
  { key: "inProgress", label: "In progress", color: STATUS_HEX.inProgress },
  { key: "done", label: "Done", color: STATUS_HEX.done },
] as const;

type SegmentKey = (typeof SEGMENTS)[number]["key"];

/**
 * A donut of the user's projects broken down by status, with the total in the
 * center and a full legend (every status, with its share) alongside. Renders a
 * calm empty ring when there are no projects yet. Client component — Recharts
 * measures the DOM, so it can't run on the server.
 */
export function ProjectStatusChart({
  notStarted,
  inProgress,
  done,
  total,
}: ProjectStatusChartProps) {
  const values: Record<SegmentKey, number> = { notStarted, inProgress, done };

  // One slice per non-zero status — zero-value slices would render as invisible
  // gaps. The legend below still lists every status.
  const data = SEGMENTS.filter((s) => values[s.key] > 0).map((s) => ({
    name: s.label,
    value: values[s.key],
    color: s.color,
  }));

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
      <div className="relative size-44 shrink-0">
        {total > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={58}
                outerRadius={80}
                paddingAngle={data.length > 1 ? 3 : 0}
                cornerRadius={6}
                strokeWidth={0}
                startAngle={90}
                endAngle={-270}
              >
                {data.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
              <Tooltip
                cursor={false}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  fontSize: "0.8125rem",
                  padding: "0.375rem 0.625rem",
                  boxShadow: "0 1px 2px rgb(0 0 0 / 0.05)",
                }}
                labelStyle={{ color: "var(--foreground)" }}
                itemStyle={{ color: "var(--foreground)" }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-muted-foreground border-border flex size-full items-center justify-center rounded-full border-[16px] text-center text-sm">
            None yet
          </div>
        )}

        {total > 0 ? (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold tracking-tight leading-none tabular-nums">
              {total}
            </span>
            <span className="text-muted-foreground mt-1 text-xs">
              {total === 1 ? "project" : "projects"}
            </span>
          </div>
        ) : null}
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2.5">
        {SEGMENTS.map((s) => {
          const value = values[s.key];
          const pct = total > 0 ? Math.round((value / total) * 100) : 0;
          return (
            <li key={s.key} className="flex items-center gap-3 text-sm">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: s.color }}
                aria-hidden
              />
              <span className="flex-1 truncate">{s.label}</span>
              <span className="text-muted-foreground tabular-nums">
                {value} · {pct}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
