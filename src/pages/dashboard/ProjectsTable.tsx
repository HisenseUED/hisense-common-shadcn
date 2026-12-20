import { useId, useState } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, ListFilter, Pencil } from "lucide-react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { IconButton } from "@/components/icon-button"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@/components/ui/pagination"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { healths, projects, statuses, type ProjectHealth } from "@/pages/examples/projects"

const pageSize = 10
const recentProjects = [...projects].sort((a, b) => b.updated.localeCompare(a.updated))
const currency = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 0 })
const healthBars = { 正常: 18, 需关注: 11, 有风险: 7, 暂停: 4 } satisfies Record<ProjectHealth, number>

function ProjectFilter({
  label, options, value, onChange,
}: {
  label: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 shrink-0 gap-1 px-2">
          <ListFilter aria-hidden="true" className="!size-3.5" />
          {label}
          <ChevronDown aria-hidden="true" className="!size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange} aria-label={label}>
          <DropdownMenuRadioItem value="">全部{label}</DropdownMenuRadioItem>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option} value={option}>{option}</DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function HealthIndicator({ health }: { health: ProjectHealth }) {
  return (
    <div className="flex items-center gap-0.5">
      <span className="sr-only">{health}</span>
      {Array.from({ length: 18 }, (_, index) => (
        <span key={index} aria-hidden="true" className={cn(
          "h-5 w-1 rounded-full", index < healthBars[health] ? "bg-success/85" : "bg-success/15",
        )} />
      ))}
    </div>
  )
}

function ProjectPagination({
  page, pageCount, onPageChange,
}: {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}) {
  const first = Math.max(1, Math.min(page - 1, pageCount - 2))
  const pageNumbers = Array.from({ length: Math.min(pageCount, 3) }, (_, index) => first + index)
  return (
    <Pagination aria-label="最近项目分页" className="ml-auto mr-0 w-auto justify-end">
      <PaginationContent className="flex-wrap gap-1">
        <PaginationItem>
          <Button variant="ghost" size="sm" className="gap-1 px-2" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft aria-hidden="true" />上一页
          </Button>
        </PaginationItem>
        {first > 1 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
        {pageNumbers.map((number) => (
          <PaginationItem key={number}>
            <Button
              variant={page === number ? "outline" : "ghost"}
              className="size-8 p-0"
              aria-label={`第 ${number} 页`}
              aria-current={page === number ? "page" : undefined}
              onClick={() => onPageChange(number)}
            >
              {number}
            </Button>
          </PaginationItem>
        ))}
        {pageNumbers[pageNumbers.length - 1] < pageCount && <PaginationItem><PaginationEllipsis /></PaginationItem>}
        <PaginationItem>
          <Button variant="ghost" size="sm" className="gap-1 px-2" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
            下一页<ChevronRight aria-hidden="true" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export function ProjectsTable() {
  const searchId = useId()
  const [query, setQuery] = useState("")
  const [stage, setStage] = useState("")
  const [health, setHealth] = useState("")
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(() => new Set<string>())

  const keyword = query.trim().toLowerCase()
  const filtered = recentProjects.filter((project) =>
    `${project.id} ${project.name}`.toLowerCase().includes(keyword)
    && (!stage || project.status === stage)
    && (!health || project.health === health),
  )
  const pageCount = Math.ceil(filtered.length / pageSize)
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)
  const selectedCount = visible.filter(({ id }) => selected.has(id)).length
  const pageChecked = selectedCount > 0 && (selectedCount === visible.length || "indeterminate")

  function updateSelection(ids: string[], checked: boolean) {
    setSelected((current) => {
      const next = new Set(current)
      for (const id of ids) {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  return (
    <Card className="min-w-0 shadow-none">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 space-y-0 p-4">
        <div className="space-y-1.5">
          <CardTitle className="font-medium">最近项目</CardTitle>
          <CardDescription>跟踪项目从草稿、进行中到完成的各个阶段。</CardDescription>
        </div>
        <div className="flex min-w-0 max-w-full items-center gap-2">
          <label htmlFor={searchId} className="sr-only">搜索项目</label>
          <Input
            id={searchId}
            type="search"
            className="h-7 w-44 min-w-0 px-2.5 md:w-52"
            placeholder="搜索项目…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
          />
          <ProjectFilter
            label="阶段"
            options={statuses}
            value={stage}
            onChange={(value) => {
              setStage(value)
              setPage(1)
            }}
          />
          <ProjectFilter
            label="健康度"
            options={healths}
            value={health}
            onChange={(value) => {
              setHealth(value)
              setPage(1)
            }}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-4 px-0 pb-5">
        <Table aria-label="最近项目" className="whitespace-nowrap [&_td]:px-4 [&_td]:py-4 [&_th]:px-4">
          <TableHeader className="border-t [&_th]:h-11 [&_th]:text-sm [&_th]:font-medium [&_th]:text-foreground">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead scope="col" className="w-10">
                <Checkbox
                  aria-label="全选本页项目"
                  className="shadow-none"
                  checked={pageChecked}
                  disabled={visible.length === 0}
                  onCheckedChange={(checked) => updateSelection(visible.map(({ id }) => id), checked === true)}
                />
              </TableHead>
              <TableHead scope="col">编号</TableHead>
              <TableHead scope="col">项目名称</TableHead>
              <TableHead scope="col">阶段</TableHead>
              <TableHead scope="col">优先级</TableHead>
              <TableHead scope="col">健康度</TableHead>
              <TableHead scope="col">预算</TableHead>
              <TableHead scope="col" className="text-right">编辑</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {visible.map(({ id, name, status, priority, health: projectHealth, budget }) => (
              <TableRow
                key={id}
                data-state={selected.has(id) ? "selected" : undefined}
                className="border-border/50 hover:bg-transparent"
              >
                <TableCell>
                  <Checkbox
                    aria-label={`选择${name}`}
                    className="shadow-none"
                    checked={selected.has(id)}
                    onCheckedChange={(checked) => updateSelection([id], checked === true)}
                  />
                </TableCell>
                <TableCell>{id}</TableCell>
                <TableCell><Link className="font-medium hover:underline" to={`/examples/projects/${id}`}>{name}</Link></TableCell>
                <TableCell><Badge variant="outline" className="rounded-full px-2.5 font-medium">{status}</Badge></TableCell>
                <TableCell>{priority}</TableCell>
                <TableCell><HealthIndicator health={projectHealth} /></TableCell>
                <TableCell className="font-medium tabular-nums">¥{currency.format(budget)}</TableCell>
                <TableCell className="text-right">
                  <IconButton asChild variant="ghost" className="size-8 text-muted-foreground" label={`编辑${name}`}>
                    <Link to={`/examples/form?project=${id}`}><Pencil aria-hidden="true" /></Link>
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {visible.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={8} className="h-24 text-center">没有匹配的项目</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4">
          <p className="text-sm text-muted-foreground" role="status">
            显示 {visible.length} 条，共 {filtered.length} 个项目
          </p>
          <ProjectPagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </div>
      </CardContent>
    </Card>
  )
}
