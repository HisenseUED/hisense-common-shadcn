import { CalendarDays, CalendarRange } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const times = ["08:45", "09:00", "10:00", "10:20"]
const delivered = 12
const goal = 18
const goalBarCount = 42
const filledBars = Math.round((delivered / goal) * goalBarCount)
const goalPercent = Math.round((delivered / goal) * 100)

export function Reminders() {
  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-12" aria-label="会议与交付目标">
      <Card className="shadow-none xl:col-span-8">
        <CardHeader className="flex-row items-center justify-between gap-2 space-y-0 p-4">
          <CardTitle className="font-medium">今日会议</CardTitle>
          <Button asChild size="sm" variant="outline" className="h-7 px-2">
            <Link to="/status/coming-soon"><CalendarDays aria-hidden="true" />查看日程</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-1 px-4 pb-4">
          <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
            {times.map((time) => (
              <div key={time} className="flex flex-col items-center gap-1">
                <span>{time}</span>
                <span aria-hidden="true" className="h-2 w-px bg-border" />
              </div>
            ))}
          </div>
          <div className="relative h-14">
            <div aria-hidden="true" className="absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-border/80" />
            <div className="absolute inset-y-2 left-[22%] flex w-[44%] items-center gap-1 rounded-lg bg-foreground px-1.5 pr-3 text-background shadow-sm sm:gap-2 sm:pl-2">
              <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background text-foreground sm:size-7">
                <CalendarRange aria-hidden="true" className="size-3.5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium leading-none">需求评审会</div>
                <div className="truncate text-[10px] text-background/75">售后服务工作台</div>
              </div>
              <span aria-hidden="true" className="absolute inset-y-2 right-1.5 w-1 rounded-full bg-background/90" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-none xl:col-span-4">
        <CardHeader className="p-4"><CardTitle className="font-medium">本月交付目标</CardTitle></CardHeader>
        <CardContent className="space-y-1 px-4 pb-4">
          <div className="flex items-end justify-between gap-3 tabular-nums">
            <div className="text-2xl font-medium leading-none">
              {delivered} <span className="text-base font-normal text-muted-foreground">项已交付</span>
            </div>
            <span className="text-sm text-muted-foreground">目标 {goal} 项</span>
          </div>
          <div className="flex h-10 items-end gap-0.5" role="img" aria-label={`已交付${delivered}项，目标${goal}项，完成${goalPercent}%`}>
            {Array.from({ length: goalBarCount }, (_, index) => (
              <span key={index} aria-hidden="true" className="flex min-w-0 flex-1 justify-center">
                <span className={cn("h-10 w-1.5 rounded-full", index < filledBars ? "bg-muted-foreground/75" : "bg-muted-foreground/25")} />
              </span>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">已完成本月交付目标的 {goalPercent}%。</p>
        </CardContent>
      </Card>
    </section>
  )
}
