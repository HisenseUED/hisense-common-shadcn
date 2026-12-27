import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Box,
  ChevronDown,
  CirclePlus,
  Clock,
  Folder,
  Gauge,
  ListFilter,
  Plus,
  RefreshCw,
  Server,
  Settings,
} from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { IconButton } from "@/components/icon-button"
import { MoreActions, NoResults, SearchField } from "@/components/layout/ExampleControls"
import { PageHeader } from "@/components/layout/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Empty, EmptyTitle } from "@/components/ui/empty"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
  const { name, 组织, rows } = project
  const SortIcon = sort === "none" ? ArrowUpDown : sort === "ascending" ? ArrowUp : ArrowDown
  return (
    <Card className="min-w-0 gap-0 py-0 shadow-none">
      <Collapsible defaultOpen>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <CollapsibleTrigger className="group -mx-1.5 inline-flex min-h-8 items-center gap-2 rounded-md px-1.5 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none" />
            {组织}
            <span className="text-muted-foreground">（{name}）</span>
          </CollapsibleTrigger>
          <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
            <Button size="sm" variant="ghost" onClick={() => toast(`演示操作 · 添加环境 · ${name}`)}>
              <Plus />
              添加环境
            </Button>
            <MoreActions name={name} actions={["查看日志", "项目设置", "同步状态"]} />
          </div>
        </div>
        <CollapsibleContent>
          {rows.length ? (
            <Table aria-label={name} className="min-w-200 whitespace-nowrap [&_td]:px-5 [&_td]:py-4 [&_th]:px-5">
              <TableHeader className="border-t bg-muted/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead aria-sort={sort}>
                    <Button variant="ghost" size="sm" className="-ml-2" onClick={onSort}>
                      域名
                      <SortIcon />
                    </Button>
                  </TableHead>
                  <TableHead>平台</TableHead>
                  <TableHead>环境</TableHead>
                  <TableHead>健康状态</TableHead>
                  <TableHead>延迟</TableHead>
                  <TableHead>运行时长</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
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
              </TableBody>
            </Table>
          ) : (
            <Empty className="rounded-none border-t bg-muted/50">
              <EmptyTitle>此项目暂无环境</EmptyTitle>
            </Empty>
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
  const [issuesOnly, setIssuesOnly] = useState(false)
  const term = query.trim().toLowerCase()
  const visible = projects.flatMap((project) => {
    if (!filters.every((key) => key === "环境" || !selected[key] || project[key] === selected[key])) return []
    const matchesProject = [project.name, project.组织].some((text) => text.includes(term))
    const rows = project.rows.filter(
      (row) =>
        (matchesProject || row.domain.includes(term)) &&
        (!selected.环境 || row.环境 === selected.环境) &&
        (!issuesOnly || row.health === "异常"),
    )
    if (!rows.length && (project.rows.length || !matchesProject || selected.环境 || issuesOnly)) return []
    if (sort !== "none") rows.sort((a, b) => (sort === "ascending" ? 1 : -1) * a.domain.localeCompare(b.domain))
    return [{ ...project, rows }]
  })

  function reset() {
    setQuery("")
    setSelected({})
    setIssuesOnly(false)
  }

  return (
    <div className="grid min-w-0 gap-4">
      <PageHeader
        title="系统运维"
        description="监控海信各项目的运行环境与服务状态。数据为模拟数据。"
        actions={
          <>
            <span className="text-sm text-muted-foreground" aria-live="polite">
              最近更新 {updated}
            </span>
            <IconButton
              label="刷新"
              size="icon-sm"
              variant="outline"
              onClick={() => {
                setUpdated(new Date().toLocaleTimeString("zh-CN", { hour12: false }))
                toast("演示操作 · 刷新")
              }}
            >
              <RefreshCw />
            </IconButton>
            <IconButton
              label="运维设置"
              variant="outline"
              size="icon-sm"
              onClick={() => toast("演示操作 · 运维设置")}
            >
              <Settings />
            </IconButton>
          </>
        }
      >
        <div className="mt-2 flex flex-wrap gap-2">
          <Badge variant="outline" className="rounded-sm">
            <Folder />
            {projects.length} 个项目
          </Badge>
          <Badge variant="outline" className="rounded-sm">
            <Box />
            {projects.reduce((sum, project) => sum + project.rows.length, 0)} 个环境
          </Badge>
          <Badge variant="outline" className="rounded-sm">
            <Server />
            {summary.servers} 台服务器
          </Badge>
          <Badge variant="outline" className="rounded-sm">
            <span className="size-2 rounded-full bg-success" />
            全局可用率 {summary.uptime}
          </Badge>
        </div>
      </PageHeader>
      <div className="flex flex-col gap-3 xl:flex-row">
        <SearchField label="搜索项目或域名" value={query} onChange={setQuery} shortcut />
        <div className="flex flex-wrap gap-2">
          {filters.map((key) => (
            <DropdownMenu key={key}>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline">
                    <CirclePlus />
                    {key}
                    {selected[key] && ` · ${selected[key]}`}
                  </Button>
                }
              />
              <DropdownMenuContent>
                <DropdownMenuRadioGroup
                  value={selected[key] ?? ""}
                  onValueChange={(value) => setSelected({ ...selected, [key]: value })}
                >
                  <DropdownMenuRadioItem value="">全部{key}</DropdownMenuRadioItem>
                  {options[key].map((option) => (
                    <DropdownMenuRadioItem key={option} value={option}>
                      {option}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline">
                  <ListFilter />
                  {issuesOnly ? "仅异常" : "筛选"}
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setIssuesOnly(!issuesOnly)}>
                {issuesOnly ? "显示所有状态" : "仅看异常"}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={reset}>重置筛选</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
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
