import { useState } from "react"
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
import { SearchField } from "@/components/layout/ExampleControls"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@/components/ui/pagination"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { ProjectForm } from "@/pages/examples/ProjectForm"
import { healths, statuses, type Project, type ProjectHealth, type ProjectStore } from "@/pages/examples/projects"

const pageSize = 10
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
      <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="shrink-0">
          <ListFilter aria-hidden="true" />
          {label}
          <ChevronDown aria-hidden="true" />
        </Button>} />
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
          "h-5 w-1 rounded-full", index < healthBars[health] ? "bg-success-foreground" : "bg-success-foreground/15",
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
          <Button variant="ghost" size="sm" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft aria-hidden="true" />上一页
          </Button>
        </PaginationItem>
        {first > 1 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
        {pageNumbers.map((number) => (
          <PaginationItem key={number}>
            <Button
              variant={page === number ? "outline" : "ghost"}
              className="min-w-8"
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
          <Button variant="ghost" size="sm" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
            下一页<ChevronRight aria-hidden="true" />
          </Button>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

export function ProjectsTable({ projects, saveProject }: ProjectStore) {
  const [editing, setEditing] = useState<Project | null>(null)
  const recentProjects = [...projects].sort((a, b) => b.updated.localeCompare(a.updated))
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
  const pageChecked = selectedCount > 0 && selectedCount === visible.length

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
      <CardHeader className="flex flex-wrap items-start justify-between gap-3 px-4">
        <div className="space-y-1.5">
          <CardTitle>最近项目</CardTitle>
          <CardDescription>跟踪项目从草稿、进行中到完成的各个阶段。</CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 px-0">
        <div className="flex flex-wrap items-center gap-2 px-4">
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
          <div className="ml-auto flex w-64 max-w-full items-center">
            <SearchField
              label="搜索项目"
              value={query}
              clearable
              onChange={(value) => {
                setQuery(value)
                setPage(1)
              }}
            />
          </div>
        </div>
        <Table aria-label="最近项目" className="whitespace-nowrap [&_td]:px-4 [&_td]:py-4 [&_th]:px-4">
          <TableHeader className="border-t [&_th]:h-11 [&_th]:text-sm [&_th]:font-medium [&_th]:text-foreground">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead scope="col" className="w-10">
                <Checkbox
                  aria-label="全选本页项目"
                  className="shadow-none"
                  checked={pageChecked}
                  indeterminate={selectedCount > 0 && !pageChecked}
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
            {visible.map((project) => (
              <TableRow
                key={project.id}
                data-state={selected.has(project.id) ? "selected" : undefined}
                className="border-border/50 motion-reduce:transition-none"
              >
                <TableCell>
                  <Checkbox
                    aria-label={`选择${project.name}`}
                    className="shadow-none"
                    checked={selected.has(project.id)}
                    onCheckedChange={(checked) => updateSelection([project.id], checked === true)}
                  />
                </TableCell>
                <TableCell>{project.id}</TableCell>
                <TableCell><Link className="font-medium hover:underline" to={`/examples/projects/${project.id}`}>{project.name}</Link></TableCell>
                <TableCell><Badge variant="outline" className="rounded-full px-2.5 font-medium">{project.status}</Badge></TableCell>
                <TableCell>{project.priority}</TableCell>
                <TableCell><HealthIndicator health={project.health} /></TableCell>
                <TableCell className="font-medium tabular-nums">¥{currency.format(project.budget)}</TableCell>
                <TableCell className="text-right">
                  <IconButton variant="ghost" className="text-muted-foreground" label={`编辑${project.name}`} onClick={() => setEditing(project)}><Pencil aria-hidden="true" /></IconButton>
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
      {editing && (
        <ProjectForm project={editing} saveProject={saveProject} onSaved={() => setEditing(null)} onCancel={() => setEditing(null)} />
      )}
    </Card>
  )
}
