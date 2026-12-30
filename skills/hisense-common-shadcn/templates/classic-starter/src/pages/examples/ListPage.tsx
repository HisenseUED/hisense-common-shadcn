import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronLeft, ChevronRight, Columns3, FolderKanban, MoreHorizontal, Plus, Search, Upload } from "lucide-react"
import { useId, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { ListEmpty } from "@/components/layout/ExampleControls"
import { DemoSettings } from "@/components/layout/DemoSettings"
import { PageHeader } from "@/components/layout/PageHeader"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { IconButton } from "@/components/icon-button"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { FilterToolbar } from "@/components/layout/FilterToolbar"
import { Label } from "@/components/ui/label"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@/components/ui/pagination"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { RecordActionHead, RecordTable, recordTableFrame } from "@/components/layout/RecordTable"
import { TableCell, TableHead, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { departments, formatDate, ownerOptions, type Project, type ProjectStore, statuses } from "./projects"
import { ProjectForm } from "./ProjectForm"
import { StatusBadge } from "./StatusBadge"

type SortKey = "name" | "progress" | "updated"
type Sort = { key: SortKey; direction: "asc" | "desc" }
type Column = "department" | "owner" | "progress" | "updated"

const frozen = "sticky z-10 bg-card"
const frozenCheck = cn(frozen, "left-0 pl-4")
const frozenProject = cn(frozen, "left-10 [[data-scrolled-left]_&]:shadow-[inset_-1px_0_var(--color-border)]")
const frozenActions = cn(frozen, "right-0 text-right [[data-scrolled-right]_&]:shadow-[inset_1px_0_var(--color-border)]")

// 官方 Table 在表格外包了一层滚动容器。列设置和侧栏变化都可能改变可滚动范围。
function trackScrollEdges(table: HTMLTableElement | null) {
  if (!table?.parentElement) return
  const container = table.parentElement

  function update() {
    container.toggleAttribute("data-scrolled-left", container.scrollLeft > 0)
    container.toggleAttribute("data-scrolled-right", container.scrollLeft + container.clientWidth < container.scrollWidth)
  }

  const observer = new ResizeObserver(update)
  observer.observe(container)
  observer.observe(table)
  container.addEventListener("scroll", update, { passive: true })
  update()
  return () => {
    observer.disconnect()
    container.removeEventListener("scroll", update)
  }
}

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

export function ListPage({ projects, saveProject }: ProjectStore) {
  const [editor, setEditor] = useState<{ project?: Project } | null>(null)
  const [params, setParams] = useSearchParams()
  const state = params.get("state") ?? ""
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<string | null>(null)
  const [department, setDepartment] = useState<string | null>(null)
  const [owner, setOwner] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>({ key: "updated", direction: "desc" })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [hidden, setHidden] = useState<Set<Column>>(new Set())
  const [archived, setArchived] = useState<Set<string>>(new Set())
  const [confirmation, setConfirmation] = useState<{ action: "export"; ids: string[] } | { action: "archive"; id: string } | null>(null)

  const keyword = query.trim().toLowerCase()
  const available = projects.filter(({ id }) => !archived.has(id))
  const results = available
    .filter(({ id, name, department: dept, owner }) => `${id} ${name} ${dept} ${owner}`.toLowerCase().includes(keyword))
    .filter((project) => status === null || project.status === status)
    .filter((project) => department === null || project.department === department)
    .filter((project) => owner === null || project.owner === owner)
    .sort((a, b) => {
      const order = sort.key === "progress" ? a.progress - b.progress : a[sort.key].localeCompare(b[sort.key], "zh-CN")
      return sort.direction === "asc" ? order : -order
    })
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = results.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const selectedIds = [...selected].filter((id) => available.some((project) => project.id === id))
  const pageSelected = rows.filter(({ id }) => selected.has(id)).length
  const filterFields = [
    { id: "project-status", label: "状态", options: statuses, value: status, setValue: setStatus },
    { id: "project-department", label: "部门", options: departments, value: department, setValue: setDepartment },
    { id: "project-owner", label: "负责人", options: ownerOptions, value: owner, setValue: setOwner },
  ]
  const filtered = keyword !== "" || filterFields.some(({ value }) => value !== null)
  const show = (column: Column) => !hidden.has(column)

  function finishEditing() {
    if (editor && !editor.project) {
      resetFilters()
      if (state) showState("")
      setSort({ key: "updated", direction: "desc" })
    }
    setEditor(null)
  }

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
    resetPanelFilters()
  }

  function resetPanelFilters() {
    setStatus(null)
    setDepartment(null)
    setOwner(null)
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

  function archive(id: string) {
    setArchived((current) => new Set([...current, id]))
    setSelected((current) => new Set([...current].filter((item) => item !== id)))
    toast.success("已归档 1 个项目", {
      description: "本次操作用于演示。",
      action: { label: "撤销", onClick: () => setArchived((current) => new Set([...current].filter((item) => item !== id))) },
    })
  }

  const ready = state !== "loading" && state !== "error"
  const showEmpty = ready && (state === "empty" || rows.length === 0)
  const tableShown = ready && !showEmpty
  return (
    <div data-page-fill className="flex flex-col gap-4 md:min-h-0 md:flex-1">
      <PageHeader
        title="基础列表"
        description="按名称、编号、负责人、部门或状态查找项目，支持排序、导出和列设置。数据为模拟数据。"
        actions={(
          <>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button type="button" variant="outline">导出<ChevronDown aria-hidden="true" /></Button>} />
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem disabled={results.length === 0} onClick={() => setConfirmation({ action: "export", ids: results.map(({ id }) => id) })}>
                  导出全部
                </DropdownMenuItem>
                <DropdownMenuItem disabled={selectedIds.length === 0} onClick={() => setConfirmation({ action: "export", ids: selectedIds })}>
                  导出所选
                  <DropdownMenuShortcut>{selectedIds.length} 项</DropdownMenuShortcut>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button type="button" variant="outline" onClick={() => toast("演示操作 · 导入项目", { description: "本次操作用于演示。" })}><Upload aria-hidden="true" />导入</Button>
            <Button type="button" onClick={() => setEditor({})}><Plus aria-hidden="true" />新建项目</Button>
          </>
        )}
      />
      <FilterToolbar
        fields={filterFields.map((field) => ({
          ...field,
          setValue: (value) => {
            field.setValue(value)
            setPage(1)
          },
        }))}
        onReset={resetPanelFilters}
        search={{
          id: "project-search",
          label: "搜索项目",
          placeholder: "名称、编号或负责人",
          value: query,
          onChange: (value) => {
            setQuery(value)
            setPage(1)
          },
        }}
      >
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button type="button" variant="outline"><Columns3 aria-hidden="true" />列设置</Button>} />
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
      </FilterToolbar>
      <section aria-label="项目列表" className={cn("flex flex-col md:min-h-0 md:flex-1", !showEmpty && recordTableFrame)}>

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
        ) : showEmpty ? (
          filtered && state !== "empty" ? (
            <ListEmpty icon={Search} title="没有找到项目" description="试试其他关键词，或清除搜索和筛选条件。">
              <Button size="sm" variant="outline" onClick={() => {
                resetFilters()
                document.getElementById("project-search")?.focus()
              }}>清除筛选</Button>
            </ListEmpty>
          ) : (
            <ListEmpty icon={FolderKanban} title="暂无项目" description="新建或导入项目后，可以在这里查看和管理项目。">
              <Button size="sm" onClick={() => setEditor({})}><Plus aria-hidden="true" />新建项目</Button>
              {state === "empty" && <Button size="sm" variant="outline" onClick={() => showState("")}>恢复示例数据</Button>}
            </ListEmpty>
          )
        ) : (
          <div className="min-h-0 flex-1 *:data-[slot=table-container]:h-full *:data-[slot=table-container]:overflow-auto">
            <RecordTable
              ref={trackScrollEdges}
              aria-label="项目列表"
              header={(
                <>
                  <TableHead scope="col" className={cn(frozenCheck, "w-10 min-w-10")}>
                    <Checkbox
                      className="shadow-none"
                      aria-label="选择本页全部项目"
                      checked={pageSelected === rows.length}
                      indeterminate={pageSelected > 0 && pageSelected < rows.length}
                      onCheckedChange={(checked) => togglePage(checked === true)}
                    />
                  </TableHead>
                  <SortHead column="name" label="项目" className={cn(frozenProject, "w-48 min-w-48")} sort={sort} onSort={toggleSort} />
                  {show("department") && <TableHead scope="col" className="min-w-36">部门</TableHead>}
                  {show("owner") && <TableHead scope="col" className="min-w-28">负责人</TableHead>}
                  <TableHead scope="col" className="min-w-32">状态</TableHead>
                  {show("progress") && <SortHead column="progress" label="进度" className="min-w-40" sort={sort} onSort={toggleSort} />}
                  {show("updated") && <SortHead column="updated" label="最近更新" className="min-w-40" sort={sort} onSort={toggleSort} />}
                  <RecordActionHead visibleButtons={1} className={cn(frozenActions, "w-14 min-w-14")} />
                </>
              )}
            >
              {rows.map((project) => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  show={show}
                  checked={selected.has(project.id)}
                  onCheck={(checked) => toggleRow(project.id, checked)}
                  onEdit={() => setEditor({ project })}
                  onArchive={() => setConfirmation({ action: "archive", id: project.id })}
                />
              ))}
            </RecordTable>
          </div>
        )}
      </section>

      {tableShown && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-muted-foreground">
            {selectedIds.length ? `已选 ${selectedIds.length} 条` : `共 ${results.length} 条`}
          </p>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
            <Select items={{ "10": "10 条/页", "20": "20 条/页" }} value={String(pageSize)} onValueChange={(value) => {
              if (value === null) return
              setPageSize(Number(value))
              setPage(1)
            }}>
              <SelectTrigger size="sm" className="w-24" aria-label="每页条数"><SelectValue /></SelectTrigger>
              <SelectContent>
                {[10, 20].map((size) => <SelectItem key={size} value={String(size)}>{size} 条/页</SelectItem>)}
              </SelectContent>
            </Select>
            <Pagination aria-label="列表分页" className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <IconButton
                    type="button"
                    variant="ghost"
                    size="icon-sm"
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
                      <Button type="button" variant={item === currentPage ? "outline" : "ghost"} size="sm" className="min-w-7" aria-label={`第 ${item} 页`} aria-current={item === currentPage ? "page" : undefined} onClick={() => setPage(item)}>
                        {item}
                      </Button>
                    )}
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <IconButton
                    type="button"
                    variant="ghost"
                    size="icon-sm"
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
        </div>
      )}
      <DemoSettings>
        <div className="space-y-3">
          <Label id="demo-list-state">列表状态</Label>
          <RadioGroup aria-labelledby="demo-list-state" value={state} onValueChange={(value) => showState(String(value))}>
            {demoStates.map(({ value, label }) => (
              <div key={label} className="flex items-center gap-2">
                <RadioGroupItem id={`demo-state-${value || "default"}`} value={value} />
                <Label htmlFor={`demo-state-${value || "default"}`}>{label}</Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      </DemoSettings>
      {editor && (
        <ProjectForm
          project={editor.project}
          saveProject={saveProject}
          onSaved={finishEditing}
          onCancel={() => setEditor(null)}
        />
      )}
      <AlertDialog open={confirmation !== null} onOpenChange={(open) => { if (!open) setConfirmation(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirmation?.action === "export" ? "导出" : "归档"} {confirmation?.action === "export" ? confirmation.ids.length : 1} 个项目？</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmation?.action === "export" ? "本次导出用于演示。" : "归档后项目不再出现在列表中，可在提示中撤销。"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction variant={confirmation?.action === "archive" ? "destructive" : "default"} onClick={() => {
              if (confirmation?.action === "archive") archive(confirmation.id)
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
      <Button type="button" variant="ghost" size="sm" className="-ml-2.5 text-sm" onClick={() => onSort(column)}>
        {label}
        <Icon aria-hidden="true" className={cn(!active && "opacity-50")} />
      </Button>
    </TableHead>
  )
}

function ProjectRow({ project, show, checked, onCheck, onEdit, onArchive }: {
  project: Project
  show: (column: Column) => boolean
  checked: boolean
  onCheck: (checked: boolean) => void
  onEdit: () => void
  onArchive: () => void
}) {
  const nameId = useId()
  const { id, name, department, owner, status, progress, updated } = project
  return (
    <TableRow
      data-state={checked ? "selected" : undefined}
      className={cn(
        "motion-reduce:transition-none",
        // 冻结列用不透明卡片底色，叠加官方行背景，避免滚动内容透出。
        "[&:is(:hover,:has([aria-expanded=true]),[data-state=selected])_td.sticky]:bg-[linear-gradient(var(--row-tint),var(--row-tint))]",
        "[--row-tint:color-mix(in_oklab,var(--color-muted)_50%,transparent)] data-[state=selected]:[--row-tint:var(--color-muted)]",
      )}
    >
      <TableCell className={frozenCheck}>
        <Checkbox className="shadow-none" aria-label={`选择${name}`} checked={checked} onCheckedChange={(value) => onCheck(value === true)} />
      </TableCell>
      <TableCell className={frozenProject}>
        <Link id={nameId} to={`/examples/projects/${id}`} className="inline-block max-w-40 truncate align-middle font-medium hover:underline" title={name}>{name}</Link>
        <span className="ml-2 text-xs text-muted-foreground">{id}</span>
      </TableCell>
      {show("department") && <TableCell>{department}</TableCell>}
      {show("owner") && <TableCell>{owner}</TableCell>}
      <TableCell><StatusBadge status={status} /></TableCell>
      {show("progress") && (
        <TableCell>
          <div className="flex items-center gap-2">
            <div aria-hidden="true" className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-sm tabular-nums">{progress}%</span>
          </div>
        </TableCell>
      )}
      {show("updated") && <TableCell>{formatDate(updated)}</TableCell>}
      <TableCell className={frozenActions}>
        <DropdownMenu>
          <DropdownMenuTrigger render={<IconButton type="button" variant="ghost" size="icon-sm" label="更多操作" aria-describedby={nameId}><MoreHorizontal aria-hidden="true" /></IconButton>} />
          <DropdownMenuContent align="end">
            <DropdownMenuItem render={<Link to={`/examples/projects/${id}`} />}>查看详情</DropdownMenuItem>
            <DropdownMenuItem onClick={onEdit}>编辑</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={onArchive}>归档</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}
