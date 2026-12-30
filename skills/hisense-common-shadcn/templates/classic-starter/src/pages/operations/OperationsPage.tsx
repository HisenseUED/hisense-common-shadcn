import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Box,
  Clock,
  Gauge,
  Plus,
  RefreshCw,
  Server,
  Settings,
} from "lucide-react"
import { useId, useState } from "react"
import { toast } from "sonner"
import { IconButton } from "@/components/icon-button"
import { ListEmpty, MoreActions, NoResults } from "@/components/layout/ExampleControls"
import { RecordTable } from "@/components/layout/RecordTable"
import { FilterToolbar } from "@/components/layout/FilterToolbar"
import { PageHeader } from "@/components/layout/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PanelTrigger } from "@/components/layout/PanelTrigger"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"
import { TableCell, TableHead, TableRow } from "@/components/ui/table"
import { filters, projects, summary, type Filter, type Project } from "./data"

const statusStyles = {
  生产: "bg-success/10 text-success-foreground",
  在线: "bg-success/10 text-success-foreground",
  预发: "bg-info/10 text-info-foreground",
  测试: "bg-info/10 text-info-foreground",
  已过期: "bg-destructive/10 text-destructive-foreground",
  异常: "bg-destructive/10 text-destructive-foreground",
}

function Status({ value }: { value: keyof typeof statusStyles }) {
  return (
    <Badge variant="outline" className={`rounded-md border-transparent ${statusStyles[value]}`}>
      {value}
    </Badge>
  )
}

const options = Object.fromEntries(
  filters.map((key) => [
    key,
    [
      ...new Set(
        projects.flatMap((project) => (key === "环境" ? project.rows.map((row) => row.环境) : [project[key]])),
      ),
    ],
  ]),
) as Record<Filter, string[]>

type Sort = "ascending" | "descending" | "none"

function ProjectGroup({ project, sort, onSort }: { project: Project; sort: Sort; onSort: () => void }) {
  const nameId = useId()
  const { name, 组织, rows } = project
  const addEnvironment = () => toast(`演示操作 · 添加环境 · ${name}`)
  const SortIcon = sort === "none" ? ArrowUpDown : sort === "ascending" ? ArrowUp : ArrowDown
  return (
    <Card className="min-w-0 gap-0 py-0">
      <Collapsible defaultOpen>
        <div className="flex flex-wrap items-center">
          <PanelTrigger className="min-w-0 justify-start gap-2 sm:flex-1">
            {组织}
            <span id={nameId} className="text-muted-foreground">（{name}）</span>
          </PanelTrigger>
          <div className="flex w-full items-center justify-between gap-2 px-4 pb-2 sm:w-auto sm:pb-0">
            <Button size="sm" variant="ghost" aria-describedby={nameId} onClick={addEnvironment}>
              <Plus />
              添加环境
            </Button>
            <MoreActions name={name} nameId={nameId} actions={["查看日志", "项目设置", "同步状态"]} />
          </div>
        </div>
        <CollapsibleContent>
          {rows.length ? (
            <RecordTable
              aria-label={name}
              className="min-w-200 border-t whitespace-nowrap [&_td]:px-5 [&_th]:px-5"
              header={(
                <>
                  <TableHead scope="col" aria-sort={sort}>
                    <Button variant="ghost" size="sm" className="-ml-2 text-sm" onClick={onSort}>
                      域名
                      <SortIcon />
                    </Button>
                  </TableHead>
                  <TableHead scope="col">平台</TableHead>
                  <TableHead scope="col">环境</TableHead>
                  <TableHead scope="col">健康状态</TableHead>
                  <TableHead scope="col">延迟</TableHead>
                  <TableHead scope="col">运行时长</TableHead>
                </>
              )}
            >
              {rows.map((row) => (
                <TableRow key={row.domain} className="motion-reduce:transition-none">
                  <TableCell className="font-medium">{row.domain}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Box className="size-4" />
                      {row.platform}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Status value={row.环境} />
                  </TableCell>
                  <TableCell>
                    <Status value={row.health} />
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Gauge className="size-4" />
                      {row.latency} ms
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="size-4" />
                      {row.uptime}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </RecordTable>
          ) : (
            <ListEmpty
              className="rounded-none border-t py-4"
              icon={Server}
              title="此项目暂无环境"
              description="添加环境后，可以在这里查看运行状态。"
            >
              <Button size="sm" onClick={addEnvironment}><Plus aria-hidden="true" />添加环境</Button>
            </ListEmpty>
          )}
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

export default function OperationsPage() {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Partial<Record<Filter, string>>>({})
  const [sort, setSort] = useState<Sort>("none")
  const [updated, setUpdated] = useState(summary.updated)
  const [health, setHealth] = useState<string | null>(null)
  const term = query.trim().toLowerCase()
  const visible = projects.flatMap((project) => {
    if (!filters.every((key) => key === "环境" || !selected[key] || project[key] === selected[key])) return []
    const matchesProject = [project.name, project.组织].some((text) => text.includes(term))
    const rows = project.rows.filter(
      (row) =>
        (matchesProject || row.domain.includes(term)) &&
        (!selected.环境 || row.环境 === selected.环境) &&
        (!health || row.health === health),
    )
    if (!rows.length && (project.rows.length || !matchesProject || selected.环境 || health)) return []
    if (sort !== "none") rows.sort((a, b) => (sort === "ascending" ? 1 : -1) * a.domain.localeCompare(b.domain))
    return [{ ...project, rows }]
  })

  function resetPanelFilters() {
    setSelected({})
    setHealth(null)
  }

  function reset() {
    setQuery("")
    resetPanelFilters()
  }

  const filterFields = filters.map((key) => ({
    id: `operations-${key}`,
    label: key,
    options: options[key],
    value: selected[key] ?? null,
    setValue: (value: string | null) => setSelected((current) => ({ ...current, [key]: value ?? undefined })),
  }))

  return (
    <div className="grid min-w-0 gap-4">
      <PageHeader
        title="系统列表"
        description="监控海信各项目的运行环境与服务状态。数据为模拟数据。"
        actions={
          <>
            <span className="text-sm text-muted-foreground" aria-live="polite">
              最近更新 {updated}
            </span>
            <IconButton
              label="运维设置"
              variant="outline"
              onClick={() => toast("演示操作 · 运维设置")}
            >
              <Settings />
            </IconButton>
            <IconButton
              label="刷新"
              variant="outline"
              onClick={() => {
                setUpdated(new Date().toLocaleTimeString("zh-CN", { hour12: false }))
                toast("演示操作 · 刷新")
              }}
            >
              <RefreshCw />
            </IconButton>
          </>
        }
      />
      <dl aria-label="运维概览" className="grid grid-cols-2 gap-y-3 rounded-xl border bg-muted/50 px-4 py-3 md:grid-cols-4">
        {[
          ["项目", projects.length],
          ["环境", projects.reduce((sum, project) => sum + project.rows.length, 0)],
          ["服务器", summary.servers],
          ["全局可用率", summary.uptime],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 px-2 md:border-l md:pl-5 md:first:border-0 md:first:pl-2">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <FilterToolbar
        fields={[
          ...filterFields,
          { id: "operations-health", label: "健康状态", options: ["在线", "异常"], value: health, setValue: setHealth },
        ]}
        onReset={resetPanelFilters}
        search={{ id: "operations-search", label: "搜索项目或域名", value: query, onChange: setQuery, shortcut: true }}
      />
      {visible.map((project) => (
        <ProjectGroup
          key={project.name}
          project={project}
          sort={sort}
          onSort={() => setSort(sort === "ascending" ? "descending" : "ascending")}
        />
      ))}
      {!visible.length && <NoResults reset={reset} />}
    </div>
  )
}
