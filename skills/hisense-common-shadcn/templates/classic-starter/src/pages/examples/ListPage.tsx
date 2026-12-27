import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Columns3, Download, MoreHorizontal, Search, X } from "lucide-react"
import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/PageHeader"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { IconButton } from "@/components/icon-button"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@/components/ui/pagination"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { departments, formatDate, type Project, projects, statuses } from "./projects"
import { StatusBadge } from "./StatusBadge"

type SortKey = "name" | "progress" | "updated"
type Sort = { key: SortKey; direction: "asc" | "desc" }
type Column = "department" | "owner" | "progress" | "updated"

const optionalColumns: { key: Column; label: string }[] = [
  { key: "department", label: "部门" },
  { key: "owner", label: "负责人" },
  { key: "progress", label: "进度" },
  { key: "updated", label: "最近更新" },
]

const demoStates = [
  { value: "", label: "默认" },
  { value: "empty", label: "空" },
  { value: "loading", label: "加载" },
  { value: "error", label: "错误" },
]

/** Page numbers with ellipses, e.g. 1 … 4 5 6 … 10. */
function pageList(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  const middle = [current - 1, current, current + 1].filter((page) => page > 1 && page < total)
  return [1, ...(middle[0] > 2 ? ["…" as const] : []), ...middle, ...(middle[middle.length - 1] < total - 1 ? ["…" as const] : []), total]
}

export function ListPage() {
  const [params, setParams] = useSearchParams()
  const state = params.get("state") ?? ""
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("all")
  const [department, setDepartment] = useState("all")
  const [sort, setSort] = useState<Sort>({ key: "updated", direction: "desc" })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [hidden, setHidden] = useState<Set<Column>>(new Set())
  const [archived, setArchived] = useState<Set<string>>(new Set())
  const [confirmation, setConfirmation] = useState<{ action: "export" | "archive"; ids: string[] } | null>(null)

  const keyword = query.trim().toLowerCase()
  const available = projects.filter(({ id }) => !archived.has(id))
  const results = available
    .filter(({ id, name, department: dept, owner }) => `${id} ${name} ${dept} ${owner}`.toLowerCase().includes(keyword))
    .filter((project) => status === "all" || project.status === status)
    .filter((project) => department === "all" || project.department === department)
    .sort((a, b) => {
      const order = sort.key === "progress" ? a.progress - b.progress : a[sort.key].localeCompare(b[sort.key], "zh-CN")
      return sort.direction === "asc" ? order : -order
    })
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = results.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const selectedIds = [...selected].filter((id) => available.some((project) => project.id === id))
  const pageSelected = rows.filter(({ id }) => selected.has(id)).length
  const filtered = keyword !== "" || status !== "all" || department !== "all"
  const show = (column: Column) => !hidden.has(column)

  function showState(value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set("state", value)
      else next.delete("state")
      return next
    })
  }

  function resetFilters() {
    setQuery("")
    setStatus("all")
    setDepartment("all")
    setPage(1)
  }

  function toggleSort(key: SortKey) {
    setSort((current) => current.key === key
      ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
      : { key, direction: key === "name" ? "asc" : "desc" })
  }

  function toggleRow(id: string, checked: boolean) {
    setSelected((current) => {
      const next = new Set(current)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function togglePage(checked: boolean) {
    setSelected((current) => {
      const next = new Set(current)
      for (const { id } of rows) {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  function archive(ids: string[]) {
    setArchived((current) => new Set([...current, ...ids]))
    setSelected((current) => new Set([...current].filter((id) => !ids.includes(id))))
    toast.success(`已归档 ${ids.length} 个项目`, {
      description: "本次操作用于演示。",
      action: { label: "撤销", onClick: () => setArchived((current) => new Set([...current].filter((id) => !ids.includes(id)))) },
    })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="项目列表"
        description="按名称、编号、负责人、部门或状态查找项目，支持排序、批量操作和列设置。数据为模拟数据。"
        actions={<Button nativeButton={false} render={<Link role="link" to="/examples/form" />}>新建项目</Button>}
      />
      <section aria-label="项目列表" className="rounded-xl border bg-card">
        <div className="flex flex-wrap items-end gap-3 border-b p-4">
          <div className="w-full space-y-2 sm:w-64">
            <Label htmlFor="project-search">搜索</Label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="project-search" type="search" className="pl-9" placeholder="名称、编号或负责人" value={query} onChange={(event) => {
                setQuery(event.target.value)
                setPage(1)
              }} />
            </div>
          </div>
          <div className="w-[calc(50%-0.375rem)] space-y-2 sm:w-36">
            <Label htmlFor="project-status">状态</Label>
            <Select items={["全部状态", ...statuses].map((label, index) => ({ value: index === 0 ? "all" : label, label }))} value={status} onValueChange={(value) => {
              if (value === null) return
              setStatus(value)
              setPage(1)
            }}>
              <SelectTrigger id="project-status" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {statuses.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="w-[calc(50%-0.375rem)] space-y-2 sm:w-36">
            <Label htmlFor="project-department">部门</Label>
            <Select items={["全部部门", ...departments].map((label, index) => ({ value: index === 0 ? "all" : label, label }))} value={department} onValueChange={(value) => {
              if (value === null) return
              setDepartment(value)
              setPage(1)
            }}>
              <SelectTrigger id="project-department" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部部门</SelectItem>
                {departments.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {filtered && <Button type="button" variant="ghost" onClick={resetFilters}><X aria-hidden="true" />重置</Button>}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button type="button" variant="outline" className="ml-auto"><Columns3 aria-hidden="true" />列设置</Button>} />
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuGroup>
                <DropdownMenuLabel>显示的列</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {optionalColumns.map(({ key, label }) => (
                  <DropdownMenuCheckboxItem key={key} checked={show(key)} closeOnClick={false} onCheckedChange={(checked) => setHidden((current) => {
                    const next = new Set(current)
                    if (checked) next.delete(key)
                    else next.add(key)
                    return next
                  })}>
                    {label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {selectedIds.length > 0 && state === "" && (
          <div className="flex flex-wrap items-center gap-2 border-b bg-accent px-4 py-2 text-accent-foreground">
            <p role="status" className="mr-auto text-sm font-medium">已选择 {selectedIds.length} 项</p>
            <Button type="button" variant="outline" size="sm" onClick={() => setConfirmation({ action: "export", ids: selectedIds })}>
              <Download aria-hidden="true" />导出
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setConfirmation({ action: "archive", ids: selectedIds })}>归档</Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(new Set())}>取消选择</Button>
          </div>
        )}
        {state === "loading" ? (
          <div className="space-y-4 p-5" role="status">
            <p className="text-sm text-muted-foreground">正在加载项目…</p>
            {[1, 2, 3, 4, 5].map((n) => <Skeleton key={n} aria-hidden="true" className="h-9 w-full" />)}
          </div>
        ) : state === "error" ? (
          <div className="space-y-3 px-4 py-12 text-center">
            <div role="alert">
              <h2 className="font-semibold">项目加载失败</h2>
              <p className="mt-1 text-sm text-muted-foreground">暂时无法获取项目数据，请重试。</p>
            </div>
            <Button variant="outline" onClick={() => {
              showState("")
              document.getElementById("project-search")?.focus()
              toast.success("已重新加载项目")
            }}>重试</Button>
          </div>
        ) : state === "empty" || rows.length === 0 ? (
          <div className="space-y-3 px-4 py-12 text-center">
            <div role="status">
              <h2 className="font-semibold">没有找到项目</h2>
              <p className="mt-1 text-sm text-muted-foreground">{filtered ? "调整搜索或筛选条件后再试。" : "还没有项目，可以先新建一个。"}</p>
            </div>
            {filtered || state === "empty" ? (
              <Button variant="outline" onClick={() => {
                resetFilters()
                showState("")
                document.getElementById("project-search")?.focus()
              }}>清除筛选</Button>
            ) : (
              <Button nativeButton={false} render={<Link role="link" to="/examples/form" />}>新建项目</Button>
            )}
          </div>
        ) : (
          <>
            <Table aria-label="项目列表">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead scope="col" className="w-10 pl-4">
                    <Checkbox
                      className="shadow-none"
                      aria-label="选择本页全部项目"
                      checked={pageSelected === rows.length}
                      indeterminate={pageSelected > 0 && pageSelected < rows.length}
                      onCheckedChange={(checked) => togglePage(checked === true)}
                    />
                  </TableHead>
                  <SortHead column="name" label="项目" sort={sort} onSort={toggleSort} />
                  {show("department") && <TableHead scope="col" className="hidden lg:table-cell">部门</TableHead>}
                  {show("owner") && <TableHead scope="col" className="hidden md:table-cell">负责人</TableHead>}
                  <TableHead scope="col">状态</TableHead>
                  {show("progress") && <SortHead column="progress" label="进度" className="hidden md:table-cell" sort={sort} onSort={toggleSort} />}
                  {show("updated") && <SortHead column="updated" label="最近更新" className="hidden lg:table-cell" sort={sort} onSort={toggleSort} />}
                  <TableHead scope="col" className="w-16 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((project) => (
                  <ProjectRow key={project.id} project={project} show={show} checked={selected.has(project.id)} onCheck={(checked) => toggleRow(project.id, checked)} onArchive={() => setConfirmation({ action: "archive", ids: [project.id] })} />
                ))}
              </TableBody>
            </Table>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <p role="status">共 {results.length} 条</p>
                <Select items={{ "10": "10 条/页", "20": "20 条/页" }} value={String(pageSize)} onValueChange={(value) => {
                  if (value === null) return
                  setPageSize(Number(value))
                  setPage(1)
                }}>
                  <SelectTrigger className="w-28" aria-label="每页条数"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[10, 20].map((size) => <SelectItem key={size} value={String(size)}>{size} 条/页</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Pagination aria-label="列表分页" className="mx-0 w-auto">
                <PaginationContent>
                  <PaginationItem>
                    <IconButton
                      type="button"
                      variant="ghost"
                      label="上一页"
                      aria-disabled={currentPage === 1}
                      className="aria-disabled:opacity-50"
                      onClick={() => {
                        if (currentPage > 1) setPage(currentPage - 1)
                      }}
                    >
                      <ChevronLeft aria-hidden="true" />
                    </IconButton>
                  </PaginationItem>
                  {pageList(currentPage, pageCount).map((item, index) => (
                    <PaginationItem key={`${item}-${index}`}>
                      {item === "…" ? <PaginationEllipsis /> : (
                        <Button type="button" variant={item === currentPage ? "outline" : "ghost"} className="min-w-8" aria-label={`第 ${item} 页`} aria-current={item === currentPage ? "page" : undefined} onClick={() => setPage(item)}>
                          {item}
                        </Button>
                      )}
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <IconButton
                      type="button"
                      variant="ghost"
                      label="下一页"
                      aria-disabled={currentPage === pageCount}
                      className="aria-disabled:opacity-50"
                      onClick={() => {
                        if (currentPage < pageCount) setPage(currentPage + 1)
                      }}
                    >
                      <ChevronRight aria-hidden="true" />
                    </IconButton>
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </>
        )}
      </section>
      <nav aria-label="模拟列表状态" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="text-muted-foreground">模拟状态</span>
        {demoStates.map(({ value, label }) => (
          <Button key={label} type="button" variant={state === value ? "secondary" : "ghost"} size="sm" aria-pressed={state === value} onClick={() => showState(value)}>
            {label}
          </Button>
        ))}
      </nav>
      <AlertDialog open={confirmation !== null} onOpenChange={(open) => { if (!open) setConfirmation(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmation?.action === "export" ? "导出" : "归档"} {confirmation?.ids.length} 个项目？</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmation?.action === "export" ? "本次导出用于演示。" : "归档后项目不再出现在列表中，可在提示中撤销。"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction variant={confirmation?.action === "archive" ? "destructive" : "default"} onClick={() => {
              if (confirmation?.action === "archive") archive(confirmation.ids)
              if (confirmation?.action === "export") {
                toast.success(`已导出 ${confirmation.ids.length} 个项目`, { description: "本次导出用于演示。" })
              }
              setConfirmation(null)
            }}>{confirmation?.action === "export" ? "导出" : "归档"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function SortHead({ column, label, className, sort, onSort }: { column: SortKey; label: string; className?: string; sort: Sort; onSort: (key: SortKey) => void }) {
  const active = sort.key === column
  const Icon = !active ? ArrowUpDown : sort.direction === "asc" ? ArrowUp : ArrowDown
  return (
    <TableHead scope="col" className={className} aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
      <Button type="button" variant="ghost" size="sm" className="-ml-2.5" onClick={() => onSort(column)}>
        {label}
        <Icon aria-hidden="true" className={cn(!active && "opacity-50")} />
      </Button>
    </TableHead>
  )
}

function ProjectRow({ project, show, checked, onCheck, onArchive }: {
  project: Project
  show: (column: Column) => boolean
  checked: boolean
  onCheck: (checked: boolean) => void
  onArchive: () => void
}) {
  const { id, name, department, owner, status, progress, updated } = project
  return (
    <TableRow className="motion-reduce:transition-none" data-state={checked ? "selected" : undefined}>
      <TableCell className="pl-4">
        <Checkbox className="shadow-none" aria-label={`选择${name}`} checked={checked} onCheckedChange={(value) => onCheck(value === true)} />
      </TableCell>
      <TableCell>
        <Link to={`/examples/projects/${id}`} className="font-medium hover:underline">{name}</Link>
        <div className="mt-1 text-xs text-muted-foreground">{id}<span className="md:hidden"> · {owner}</span></div>
      </TableCell>
      {show("department") && <TableCell className="hidden lg:table-cell">{department}</TableCell>}
      {show("owner") && <TableCell className="hidden md:table-cell">{owner}</TableCell>}
      <TableCell><StatusBadge status={status} /></TableCell>
      {show("progress") && (
        <TableCell className="hidden md:table-cell">
          <div className="flex items-center gap-2">
            <div aria-hidden="true" className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-sm tabular-nums">{progress}%</span>
          </div>
        </TableCell>
      )}
      {show("updated") && <TableCell className="hidden lg:table-cell">{formatDate(updated)}</TableCell>}
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger render={<IconButton type="button" variant="ghost" label={`${name}的操作`}><MoreHorizontal aria-hidden="true" /></IconButton>} />
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<Link to={`/examples/projects/${id}`} />}>查看详情</DropdownMenuItem>
            <DropdownMenuItem render={<Link to={`/examples/form?project=${id}`} state={{ returnTo: "/examples/list" }} />}>编辑项目</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onArchive}>归档</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}
