import { useId, useState } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { taskCompletions, taskRanges } from "./data"

const chartConfig = {
  completed: { label: "完成任务", color: "var(--primary)" },
} satisfies ChartConfig

export function TaskFlow() {
  const [months, setMonths] = useState(12)
  const patternId = useId()
  const data = taskCompletions.slice(-months)
  const total = data.reduce((sum, { completed }) => sum + completed, 0)
  const reviews = Math.round(total * 0.35)
  const percentage = Math.round((reviews / total) * 100)
  const rangeLabel = `近 ${months} 个月`
  const chartSummary = data.map(({ month, completed }) => `${month}${completed}项`).join("、")

  return (
    <Card className="shadow-none">
      <CardHeader className="flex items-center justify-between gap-2 px-4">
        <CardTitle>任务完成趋势</CardTitle>
        <Select value={String(months)} items={taskRanges.map((range) => ({ value: String(range), label: `近 ${range} 个月` }))} onValueChange={(value) => { if (value) setMonths(Number(value)) }}>
          <SelectTrigger size="sm" className="min-w-36" aria-label="任务完成趋势时间范围">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {taskRanges.map((range) => (
              <SelectItem key={range} value={String(range)}>近 {range} 个月</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 px-4 lg:grid-cols-12">
        <ChartContainer
          config={chartConfig}
          className="h-72 min-w-0 w-full lg:col-span-8"
          role="img"
          aria-label={`2026年${rangeLabel}任务完成柱状图，${chartSummary}，共${total}项。`}
        >
          <BarChart data={data} accessibilityLayer={false} margin={{ left: 0, right: 0, top: 0, bottom: 0 }} barSize={months === 12 ? 38 : 48}>
            <defs>
              <pattern id={patternId} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="4" height="4" fill="var(--color-completed)" fillOpacity={0.15} />
                <path d="M0 0v4" stroke="var(--color-completed)" strokeWidth={1.25} strokeOpacity={0.4} />
              </pattern>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
            <YAxis hide />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator labelFormatter={(month) => `2026年${month}`} />} />
            <Bar
              dataKey="completed"
              radius={[8, 8, 0, 0]}
              fill={`url(#${patternId})`}
              stroke="var(--color-completed)"
              strokeOpacity={0.5}
              strokeWidth={0.5}
              isAnimationActive={false}
            />
          </BarChart>
        </ChartContainer>

        <div className="flex flex-col gap-5 rounded-lg p-4 lg:col-span-4" aria-live="polite">
          <div className="space-y-1">
            <div className="text-4xl font-medium leading-none tabular-nums">
              {total} <span className="text-lg font-normal text-muted-foreground">项</span>
            </div>
            <p className="text-sm text-muted-foreground">{rangeLabel}累计完成的任务数。</p>
          </div>
          <div className="flex flex-col gap-3 rounded-lg border border-border/60 p-3">
            <div className="text-[11px] tracking-widest text-muted-foreground">评审会议</div>
            <div className="space-y-1.5">
              <div className="text-2xl font-medium leading-none tabular-nums">
                {reviews} <span className="text-sm font-normal text-muted-foreground">场</span>
              </div>
              <p className="text-sm text-muted-foreground">{percentage}% 的已完成任务经过评审。</p>
            </div>
            <div className="space-y-2 pt-0.5">
              <Progress value={percentage} aria-label="已完成任务的评审比例" className="[&_[data-slot=progress-track]]:h-2.5 [&_[data-slot=progress-track]]:bg-primary/20" />
              <div className="flex justify-between text-xs tabular-nums">
                <span className="font-medium">{reviews} 场评审</span>
                <span className="text-muted-foreground">{total} 项任务</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
