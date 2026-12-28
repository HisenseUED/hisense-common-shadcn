import { ArrowRight, BookOpenCheck, Info, Megaphone, Plus } from "lucide-react"
import { toast } from "sonner"
import { MetricGrid } from "@/components/layout/MetricGrid"
import { PageHeader } from "@/components/layout/PageHeader"
import { IconButton } from "@/components/icon-button"
import { clickableCard, stretchedAction } from "@/components/layout/CardInteraction"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { courses, events, metrics } from "./data"
import { AssignmentChart, PerformanceChart } from "./Charts"

const statusStyles = {
  进行中: ["bg-success", "border-success/40 bg-success/10 text-success-foreground"],
  即将开始: ["bg-warning", "border-warning/40 bg-warning/10 text-warning-foreground"],
  已取消: ["bg-destructive", "border-destructive/40 bg-destructive/10 text-destructive-foreground"],
}

function SectionHeader({ title, action }: { title: string; action: string }) {
  return (
    <CardHeader className="flex items-center justify-between">
      <CardTitle>{title}</CardTitle>
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        onClick={() => toast(`演示操作 · ${action}`)}
      >
        {action}
        <ArrowRight />
      </Button>
    </CardHeader>
  )
}

export default function TrainingPage() {
  return (
    <div className="grid min-w-0 gap-4">
      <PageHeader
        title="培训看板"
        description="查看海信员工培训进度与今日课程。数据为模拟数据。"
        actions={
          <>
            <Button size="sm" onClick={() => toast("演示操作 · 发布通知")}>
              <Megaphone />
              发布通知
            </Button>
            <Button size="sm" variant="outline" onClick={() => toast("演示操作 · 成绩册")}>
              <BookOpenCheck />
              成绩册
            </Button>
            <Button size="sm" variant="outline" onClick={() => toast("演示操作 · 布置作业")}>
              <Plus />
              布置作业
            </Button>
          </>
        }
      />
      <MetricGrid>
        {metrics.map(({ label, value, change, improved, note }) => (
          <Card key={label} className={cn(clickableCard, "gap-2")}>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>
                <button
                  type="button"
                  className={stretchedAction}
                  onClick={() => toast(`${label} · ${note}`)}
                >
                  {label}<span className="sr-only">统计说明</span>
                </button>
              </CardTitle>
              {/* Raised above the stretched button so the tooltip can show; keyboard focus stays on the title. */}
              <IconButton variant="ghost" size="icon-sm" className="relative z-10 -mr-1" label="统计说明" tabIndex={-1} onClick={() => toast(`${label} · ${note}`)}>
                <Info aria-hidden="true" />
              </IconButton>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-semibold tabular-nums">{value}</span>
                <Badge
                  variant="outline"
                  className={
                    improved
                      ? "border-positive/30 bg-positive/10 text-positive-foreground"
                      : "border-negative/30 bg-negative/10 text-negative-foreground"
                  }
                >
                  <span className="sr-only">较上月上升，{improved ? "表现向好" : "需要关注"}</span>
                  {change}
                </Badge>
              </div>
              <p className="text-right text-xs text-muted-foreground">{note}</p>
            </CardContent>
          </Card>
        ))}
      </MetricGrid>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="@container gap-2 shadow-none xl:col-span-5">
          <SectionHeader title="今日课程表" action="查看课表" />
          <CardContent className="divide-y">
            {courses.map(({ time, course, room, status }) => (
              <div key={time} className="-mx-2 grid gap-2 px-2 py-3 rounded-md transition-colors hover:bg-muted/50 motion-reduce:transition-none @md:grid-cols-[8rem_1fr_auto] @md:items-center">
                <div className="flex gap-2 text-xs">
                  <span className={cn("w-1 rounded", statusStyles[status][0])} />
                  <div>
                    <p className="font-medium tabular-nums">{time}</p>
                    <p className="text-muted-foreground">12 月 27 日 周日</p>
                  </div>
                </div>
                <div>
                  <p className="font-medium">{course}</p>
                  <p className="text-xs text-muted-foreground">{room}</p>
                </div>
                <Badge variant="outline" className={cn("rounded-md", statusStyles[status][1])}>
                  {status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="min-w-0 gap-2 shadow-none xl:col-span-7">
          <SectionHeader title="作业状态" action="查看报告" />
          <CardContent>
            <AssignmentChart />
          </CardContent>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="min-w-0 gap-2 shadow-none xl:col-span-8">
          <SectionHeader title="学习表现" action="查看分析" />
          <CardContent>
            <PerformanceChart />
          </CardContent>
        </Card>
        <Card className="shadow-none xl:col-span-4">
          <SectionHeader title="近期活动" action="查看日历" />
          <CardContent className="space-y-4">
            {events.map(({ day, title, time, type }) => (
              <div key={day} className="-mx-2 -my-1 flex items-center gap-2 px-2 py-1 rounded-md transition-colors hover:bg-muted/50 motion-reduce:transition-none">
                <div className="size-11 shrink-0 overflow-hidden rounded-sm border text-center">
                  <div className="bg-muted text-xs">1 月</div>
                  <div className="text-lg">{day}</div>
                </div>
                <div className="flex-1">
                  <p className="font-medium">{title}</p>
                  <p className="text-xs text-muted-foreground">{time}</p>
                </div>
                <Badge variant="outline" className="rounded-md">
                  {type}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
