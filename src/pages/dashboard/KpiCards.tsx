import { ArrowUpRight } from "lucide-react"
import { useLayoutEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { IconButton } from "@/components/icon-button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { metrics } from "./data"

// This is the minimum card width needed to keep the value and badge on one line.
const MIN_CARD_WIDTH = 220
const GRID_GAP = 16
const COLUMN_CLASSES = { 1: "grid-cols-1", 2: "grid-cols-2", 4: "grid-cols-4" }

function getColumnCount(width: number): keyof typeof COLUMN_CLASSES {
  if (width >= 4 * MIN_CARD_WIDTH + 3 * GRID_GAP) return 4
  if (width >= 2 * MIN_CARD_WIDTH + GRID_GAP) return 2
  return 1
}

export function KpiCards() {
  const gridRef = useRef<HTMLDivElement>(null)
  const [columnCount, setColumnCount] = useState<keyof typeof COLUMN_CLASSES>(4)

  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    setColumnCount(getColumnCount(grid.getBoundingClientRect().width))

    const observer = new ResizeObserver(([entry]) => {
      setColumnCount(getColumnCount(entry.contentRect.width))
    })
    observer.observe(grid)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="space-y-5" aria-labelledby="dashboard-overview">
      <div className="space-y-1">
        <h1 id="dashboard-overview" className="text-2xl font-semibold tracking-tight">项目概览</h1>
        <p className="text-sm text-muted-foreground">跟踪项目预算、交付进度和任务完成情况。数据为模拟数据。</p>
      </div>

      <div ref={gridRef} className={cn("grid gap-4", COLUMN_CLASSES[columnCount])}>
        {metrics.map(({ label, value, change, previous, rising, improved }) => {
          const direction = rising ? "上升" : "下降"
          return (
            <Card key={label} className="shadow-none">
              <CardHeader className="flex-row items-center justify-between space-y-0 px-4 pb-4 pt-3">
                <CardDescription>{label}</CardDescription>
                <IconButton asChild variant="ghost" className="-mr-1 size-7" label="查看项目列表">
                  <Link to="/examples/list">
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </IconButton>
              </CardHeader>
              <CardContent className="space-y-2 px-4 pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-2xl font-semibold leading-none tracking-tight tabular-nums">{value}</span>
                  <Badge variant="outline" className={cn(
                    "whitespace-nowrap font-medium",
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
      </div>
    </section>
  )
}
