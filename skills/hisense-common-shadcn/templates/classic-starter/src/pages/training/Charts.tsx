import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { assignments, performance } from "./data"

const pendingColor = "color-mix(in oklab, var(--muted-foreground) 65%, transparent)"
const series = {
  submitted: {
    label: "已提交",
    color: "var(--muted-foreground)",
    icon: () => <LegendDot color="var(--muted-foreground)" />,
  },
  pending: { label: "待提交", color: pendingColor, icon: () => <LegendDot color={pendingColor} /> },
  overdue: { label: "逾期", color: "var(--destructive)", icon: () => <LegendDot color="var(--destructive)" /> },
}
function LegendDot({ color }: { color: string }) {
  return <span className="size-2 rounded-xs" style={{ backgroundColor: color }} />
}

const keys = ["submitted", "pending", "overdue"] as const

export function AssignmentChart() {
  const summary = assignments
    .map((row) => row.group + keys.map((key) => series[key].label + row[key]).join("，"))
    .join("。")
  return (
    <ChartContainer config={series} className="h-70 w-full" role="img" aria-label={summary}>
      <BarChart data={assignments} margin={{ left: 0, right: 0 }}>
        <defs>
          {keys.map((key) => (
            <pattern key={key} id={key} width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill={series[key].color} />
              <circle cx="2" cy="2" r=".8" fill="var(--background)" opacity=".18" />
            </pattern>
          ))}
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="group" axisLine={false} tickLine={false} tickMargin={10} interval={0} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
        <ChartLegend verticalAlign="top" content={<ChartLegendContent className="justify-start" />} />
        {keys.map((key) => (
          <Bar key={key} dataKey={key} radius={4} fill={`url(#${key})`} isAnimationActive={false} />
        ))}
      </BarChart>
    </ChartContainer>
  )
}

function ProgressBar({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  payload,
}: {
  x?: number
  y?: number
  width?: number
  height?: number
  payload?: (typeof performance)[number]
}) {
  if (!payload) return null
  const center = y + height / 2
  const completed = (width * payload.score) / 100
  const compact = width < 145
  return (
    <g>
      <rect x={x} y={center - 16} width={width} height={32} rx={16} fill="var(--foreground)" opacity=".12" />
      <rect x={x} y={center - 16} width={completed} height={32} rx={16} fill="var(--foreground)" opacity=".8" />
      <circle cx={x + 16} cy={center} r={13} fill="var(--background)" />
      <text x={x + 16} y={center} textAnchor="middle" dominantBaseline="central" fill="var(--foreground)">
        {payload.teacher[0]}
      </text>
      <text
        x={compact ? x + width - 87 : x + 34}
        y={compact ? center - 25 : center}
        dominantBaseline="central"
        fill={compact ? "var(--foreground)" : "var(--background)"}
      >
        {payload.course}
      </text>
      <text
        x={x + width - (compact ? 0 : 8)}
        y={compact ? center - 25 : center}
        textAnchor="end"
        dominantBaseline="central"
        fill="var(--foreground)"
      >
        {payload.score}%
      </text>
    </g>
  )
}

export function PerformanceChart() {
  const summary = performance
    .map((row) => `${row.group} ${row.course}，讲师${row.teacher}，完成率${row.score}%`)
    .join("。")
  return (
    <ChartContainer
      config={{ duration: { label: "完成率", color: "var(--foreground)" } }}
      className="h-70 w-full"
      role="img"
      aria-label={summary}
    >
      <BarChart data={performance} layout="vertical" margin={{ left: 0, right: 16 }}>
        <CartesianGrid horizontal={false} strokeDasharray="3 4" />
        <XAxis
          type="number"
          domain={[0, 80]}
          ticks={[0, 20, 40, 60, 80]}
          tickFormatter={(day) => ["周一", "周二", "周三", "周四", "周五"][day / 20]}
          axisLine={false}
          tickLine={false}
        />
        <YAxis type="category" dataKey="group" width={44} axisLine={false} tickLine={false} />
        <Bar dataKey="start" fill="transparent" stackId="week" isAnimationActive={false} />
        <Bar dataKey="duration" shape={<ProgressBar />} stackId="week" isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  )
}
