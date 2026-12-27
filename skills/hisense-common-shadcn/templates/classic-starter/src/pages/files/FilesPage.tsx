import { Clock, Folder, FolderPlus, Grid2X2, List, SlidersHorizontal, Star, Upload } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { IconButton } from "@/components/icon-button"
import { clickableCard, stretchedAction } from "@/components/layout/CardInteraction"
import { MoreActions, NoResults, SearchField } from "@/components/layout/ExampleControls"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { files, folders, types, type FileEntry } from "./data"

function FolderGrid({ items, open }: { items: typeof folders; open: (name: string) => void }) {
  return (
    <section className="min-w-0 space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">文件夹</h2>
        <span className="text-sm text-muted-foreground">{items.length} 个文件夹</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((folder) => (
          <Card key={folder.name} size="sm" className={clickableCard}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
                  <Folder className="size-5" />
                </div>
                <div>
                  <CardTitle className="group-data-[size=sm]/card:text-base">
                    <button type="button" className={stretchedAction} onClick={() => open(folder.name)}>
                      {folder.name}
                    </button>
                  </CardTitle>
                  <CardDescription className="text-xs">{folder.count} 个文件</CardDescription>
                </div>
              </div>
              <CardAction className="relative z-10">
                <MoreActions name={folder.name} actions={["重命名", "分享", "下载"]} />
              </CardAction>
            </CardHeader>
            <CardContent className="flex justify-between gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="size-3.5" />
                更新于 {folder.modified}
              </span>
              {folder.size}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

function FileCollection({
  items,
  grid,
  stars,
  toggle,
}: {
  items: FileEntry[]
  grid: boolean
  stars: Set<string>
  toggle: (name: string) => void
}) {
  function star(name: string) {
    const active = stars.has(name)
    return (
      <IconButton
        variant="ghost"
        size="icon-sm"
        label={`${active ? "取消星标" : "添加星标"} ${name}`}
        aria-pressed={active}
        onClick={() => toggle(name)}
      >
        <Star className={active ? "fill-current" : "text-muted-foreground"} />
      </IconButton>
    )
  }
  if (!grid)
    return (
      <Card className="min-w-0 py-0 shadow-none">
        <Table aria-label="全部文件" className="whitespace-nowrap [&_td]:px-4 [&_td]:py-3 [&_th]:px-4">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>名称</TableHead>
              <TableHead>修改人</TableHead>
              <TableHead>修改时间</TableHead>
              <TableHead>大小</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((file) => {
              const Icon = types[file.type]
              return (
                <TableRow key={file.name} className="motion-reduce:transition-none">
                  <TableCell>
                    <span className="flex items-center gap-2 font-medium">
                      <Icon className="size-5 text-muted-foreground" />
                      {file.name}
                    </span>
                  </TableCell>
                  <TableCell>{file.owner}</TableCell>
                  <TableCell>{file.modified}</TableCell>
                  <TableCell>{file.size}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {star(file.name)}
                      <MoreActions name={file.name} actions={["下载", "分享", "重命名"]} />
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>
    )
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((file) => {
        const Icon = types[file.type]
        return (
          <Card key={file.name} size="sm" className={clickableCard}>
            <CardContent>
              <div className="relative grid h-36 place-items-center rounded-lg bg-muted/50 text-muted-foreground">
                <Icon className="size-12" />
                <div className="absolute top-2 right-2 z-10 text-foreground">{star(file.name)}</div>
                <div className="absolute inset-x-3 bottom-3 flex justify-between text-xs">
                  <span>{file.type}</span>
                  {file.size}
                </div>
              </div>
            </CardContent>
            <CardHeader>
              <CardTitle className="break-all group-data-[size=sm]/card:text-base">
                <button type="button" className={stretchedAction} onClick={() => toast(`演示操作 · 打开 ${file.name}`)}>
                  {file.name}
                </button>
              </CardTitle>
              <CardDescription>
                由 {file.owner} 于 {file.modified} 修改
              </CardDescription>
              <CardAction className="relative z-10">
                <MoreActions name={file.name} actions={["下载", "分享", "重命名"]} />
              </CardAction>
            </CardHeader>
          </Card>
        )
      })}
    </div>
  )
}

export default function FilesPage() {
  const [query, setQuery] = useState("")
  const [view, setView] = useState("grid")
  const [filter, setFilter] = useState("全部")
  const [sort, setSort] = useState("最近修改")
  const [stars, setStars] = useState(
    () => new Set<string>(files.filter((file) => file.starred).map((file) => file.name)),
  )
  const term = query.trim().toLowerCase()
  const matches = (name: string) => name.toLowerCase().includes(term)
  const visibleFolders = filter === "全部" ? folders.filter((folder) => matches(folder.name)) : []
  const visibleFiles = files.filter(
    (file) =>
      matches(file.name) &&
      (filter === "全部" || (filter === "星标" ? stars.has(file.name) : file.type === filter || file.folder === filter)),
  )
  if (sort === "名称") {
    visibleFiles.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))
    visibleFolders.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))
  }

  function openFolder(name: string) {
    if (!files.some((file) => file.folder === name)) {
      toast("演示操作 · 打开文件夹")
      return
    }
    setQuery("")
    setFilter(name)
  }

  function toggle(name: string) {
    const next = new Set(stars)
    if (next.has(name)) next.delete(name)
    else next.add(name)
    setStars(next)
  }

  return (
    <div className="grid min-w-0 gap-4">
      <PageHeader
        title="文件管理"
        description="整理和查找海信项目资料。数据为模拟数据。"
        actions={
          <>
            <Button variant="outline" onClick={() => toast("演示操作 · 新建文件夹")}>
              <FolderPlus />
              新建文件夹
            </Button>
            <Button onClick={() => toast("演示操作 · 上传")}>
              <Upload />
              上传
            </Button>
          </>
        }
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
        <div className="w-full max-w-lg">
          <SearchField label="搜索文件和文件夹" value={query} onChange={setQuery} />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" className="self-start">
                <SlidersHorizontal />
                筛选与排序{filter !== "全部" && ` · ${filter}`}
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>筛选</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={filter} onValueChange={setFilter}>
                {["全部", "星标", ...Object.keys(types), ...folders.map(({ name }) => name)].map((item) => (
                  <DropdownMenuRadioItem key={item} value={item}>
                    {item}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>排序</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
                <DropdownMenuRadioItem value="最近修改">最近修改</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="名称">名称</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {visibleFolders.length > 0 && <FolderGrid items={visibleFolders} open={openFolder} />}
      {visibleFiles.length > 0 && (
        <section className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium">全部文件</h2>
            <ToggleGroup
              aria-label="文件视图"
              variant="outline"
              size="sm"
              spacing={0}
              value={[view]}
              onValueChange={(values) => {
                if (values.length) setView(values[0])
              }}
            >
              <ToggleGroupItem value="grid">
                <Grid2X2 />
                网格视图
              </ToggleGroupItem>
              <ToggleGroupItem value="list">
                <List />
                列表视图
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
          <FileCollection items={visibleFiles} grid={view === "grid"} stars={stars} toggle={toggle} />
        </section>
      )}
      {!visibleFiles.length && !visibleFolders.length && (
        <NoResults
          reset={() => {
            setQuery("")
            setFilter("全部")
          }}
        />
      )}
    </div>
  )
}
