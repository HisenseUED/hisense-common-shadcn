import { ChevronLeft, ChevronRight, MoreHorizontal, Search } from "lucide-react"
import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { projects } from "./projects"

const pageSize = 5
const demoStates = [
  { value: "", label: "默认" },
  { value: "empty", label: "空" },
  { value: "loading", label: "加载" },
  { value: "error", label: "错误" },
]

export function ListPage() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("all")
  const [page, setPage] = useState(1)
  const state = params.get("state") ?? ""
  const keyword = query.trim().toLowerCase()
  const results = projects.filter(({ id, name, department, active }) =>
    `${id} ${name} ${department}`.toLowerCase().includes(keyword)
      && (filter === "all" || active === (filter === "active")),
  )
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize))
  const rows = results.slice((page - 1) * pageSize, page * pageSize)

  function showState(value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set("state", value)
      else next.delete("state")
      return next
    })
  }

  function clearFilters() {
    setQuery("")
    setFilter("all")
    setPage(1)
    showState("")
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">项目列表</h1>
          <p className="mt-2 text-sm text-muted-foreground">按名称、编号、部门或状态查找项目。</p>
        </div>
        <Button asChild><Link to="/examples/form">新建项目</Link></Button>
      </div>

      <section aria-label="项目列表" className="rounded-xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-end gap-3 border-b p-4">
          <div className="w-full space-y-2 sm:w-64">
            <Label htmlFor="project-search">搜索</Label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="project-search" type="search" className="pl-9" placeholder="名称、编号或部门" value={query} onChange={(event) => {
                setQuery(event.target.value)
                setPage(1)
              }} />
            </div>
          </div>
          <div className="w-full space-y-2 sm:w-36">
            <Label htmlFor="project-status">状态筛选</Label>
            <Select value={filter} onValueChange={(value) => {
              setFilter(value)
              setPage(1)
            }}>
              <SelectTrigger id="project-status"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="active">进行中</SelectItem>
                <SelectItem value="draft">草稿</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {state === "loading" ? (
          <div className="space-y-4 p-5" role="status">
            <p className="text-sm text-muted-foreground">正在加载项目…</p>
            {projects.slice(0, pageSize).map(({ id }) => <Skeleton key={id} aria-hidden="true" className="h-9 w-full" />)}
          </div>
        ) : state === "error" ? (
          <div className="space-y-3 px-4 py-12 text-center">
            <div role="alert">
              <h2 className="font-semibold">项目加载失败</h2>
              <p className="mt-1 text-sm text-muted-foreground">暂时无法获取项目数据，请重试。</p>
            </div>
            <Button variant="outline" onClick={() => {
              setPage(1)
              showState("")
              document.getElementById("project-search")?.focus()
              toast.success("已重新加载项目")
            }}>重试</Button>
          </div>
        ) : state === "empty" || rows.length === 0 ? (
          <div className="space-y-3 px-4 py-12 text-center">
            <div role="status">
              <h2 className="font-semibold">没有找到项目</h2>
              <p className="mt-1 text-sm text-muted-foreground">调整搜索或筛选条件后再试。</p>
            </div>
            <Button variant="outline" onClick={() => {
              clearFilters()
              document.getElementById("project-search")?.focus()
            }}>清除筛选</Button>
          </div>
        ) : (
          <>
            <Table aria-label="项目列表">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">项目</TableHead>
                  <TableHead scope="col" className="hidden md:table-cell">部门</TableHead>
                  <TableHead scope="col">状态</TableHead>
                  <TableHead scope="col" className="hidden md:table-cell">最近更新</TableHead>
                  <TableHead scope="col" className="w-16 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(({ id, name, department, active, updated }) => (
                  <TableRow key={id}>
                    <TableCell>
                      <div className="font-medium">{name}</div>
                      <div className="mt-1 text-xs text-muted-foreground">{id}<span className="md:hidden"> · {department} · {updated}</span></div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{department}</TableCell>
                    <TableCell><Badge variant={active ? "secondary" : "outline"} className="whitespace-nowrap">{active ? "进行中" : "草稿"}</Badge></TableCell>
                    <TableCell className="hidden md:table-cell">{updated}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button type="button" variant="ghost" size="icon" aria-label={`${name}的操作`}><MoreHorizontal aria-hidden="true" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link to={`/examples/form?project=${id}`}>编辑项目</Link></DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
              <p className="text-sm text-muted-foreground" role="status">共 {results.length} 条 · 第 {page} / {pageCount} 页</p>
              <nav aria-label="列表分页" className="flex gap-2">
                <Button type="button" variant="outline" size="icon" aria-label="上一页" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft aria-hidden="true" /></Button>
                <Button type="button" variant="outline" size="icon" aria-label="下一页" disabled={page === pageCount} onClick={() => setPage(page + 1)}><ChevronRight aria-hidden="true" /></Button>
              </nav>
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
    </div>
  )
}
