import { ArrowUpRight } from "lucide-react"
import { MetricGrid } from "@/components/layout/MetricGrid"
import { Link } from "react-router-dom"
import { PageHeader } from "@/components/layout/PageHeader"
import { IconButton } from "@/components/icon-button"
import { clickableCard, stretchedAction } from "@/components/layout/CardInteraction"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { metrics } from "./data"

export function KpiCards() {
  return (
    <section className="space-y-5" aria-labelledby="dashboard-overview">
      <PageHeader
        titleId="dashboard-overview"
        title="项目概览"
        description="跟踪项目预算、交付进度和任务完成情况。数据为模拟数据。"
      />

      <MetricGrid>
        {metrics.map(({ label, value, change, previous, rising, improved }) => {
          const direction = rising ? "上升" : "下降"
          return (
            <Card key={label} className={cn(clickableCard, "gap-4 py-0")}>
              <CardHeader className="flex items-center justify-between px-4 pt-3">
                <CardDescription>
                  <Link to="/examples/list" className={stretchedAction}>
                    {label}<span className="sr-only">，查看项目列表</span>
                  </Link>
                </CardDescription>
                {/* Raised above the stretched link so the tooltip can show; keyboard focus stays on the link. */}
                <IconButton variant="ghost" size="icon-sm" className="relative z-10 -mr-1" label="查看项目列表" tabIndex={-1} nativeButton={false} render={<Link role="link" to="/examples/list" />}>
                  <ArrowUpRight aria-hidden="true" />
                </IconButton>
              </CardHeader>
              <CardContent className="space-y-2 px-4 pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-2xl font-semibold leading-none tracking-tight tabular-nums">{value}</span>
                  <Badge variant="outline" className={cn(
                    "whitespace-nowrap",
                    improved ? "border-positive/30 bg-positive/10 text-positive-foreground" : "border-negative/30 bg-negative/10 text-negative-foreground",
                  )}>
                    <span className="sr-only">较上月{direction}，{improved ? "表现向好" : "需要关注"}</span>
                    {change}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{previous}</span> 上月
                </p>
              </CardContent>
            </Card>
          )
        })}
      </MetricGrid>
    </section>
  )
}
