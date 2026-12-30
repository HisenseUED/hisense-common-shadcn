import { ArrowDownWideNarrow, Clock, Folder, FolderOpen, FolderPlus, Grid2X2, List, Star, Upload } from "lucide-react"
import { useId, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { toast } from "sonner"
import { IconButton } from "@/components/icon-button"
import { clickableCard, stretchedAction } from "@/components/layout/CardInteraction"
import { ListEmpty, MoreActions, NoResults } from "@/components/layout/ExampleControls"
import { RecordActionHead, RecordTable } from "@/components/layout/RecordTable"
import { FilterToolbar } from "@/components/layout/FilterToolbar"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { TableCell, TableHead, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { files, folders, types, type FileEntry } from "./data"

function FolderGrid({ items }: { items: typeof folders }) {
  const folderId = useId()
  return (
    <section className="min-w-0 space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-medium">文件夹</h2>
        <span className="text-sm text-muted-foreground">{items.length} 个文件夹</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((folder, index) => (
          <Card key={folder.name} size="sm" className={clickableCard}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
                  <Folder className="size-5" />
                </div>
                <div>
                  <CardTitle>
                    <Link id={`${folderId}-${index}`} className={stretchedAction} to={`/examples/files/${encodeURIComponent(folder.name)}`}>
                      {folder.name}
                    </Link>
                  </CardTitle>
                  <CardDescription className="text-xs">{folder.count} 个文件</CardDescription>
                </div>
              </div>
              <CardAction className="relative z-10">
                <MoreActions name={folder.name} nameId={`${folderId}-${index}`} actions={["重命名", "分享", "下载"]} />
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
  const fileId = useId()

  function star(name: string, nameId: string) {
    const active = stars.has(name)
    return (
      <IconButton
        variant="ghost"
        size="icon-sm"
        label={active ? "取消星标" : "添加星标"}
        aria-describedby={nameId}
        aria-pressed={active}
        onClick={() => toggle(name)}
      >
        <Star className={active ? "fill-current" : "text-muted-foreground"} />
      </IconButton>
    )
  }
  if (!grid)
    return (
      <Card className="min-w-0 py-0">
        <RecordTable
          aria-label="全部文件"
          className="whitespace-nowrap [&_td]:px-4 [&_th]:px-4"
          header={(
            <>
              <TableHead scope="col">名称</TableHead>
              <TableHead scope="col">修改人</TableHead>
              <TableHead scope="col">修改时间</TableHead>
              <TableHead scope="col">大小</TableHead>
              <RecordActionHead visibleButtons={2} />
            </>
          )}
        >
          {items.map((file, index) => {
            const nameId = `${fileId}-${index}`
            const Icon = types[file.type]
            return (
              <TableRow key={file.name} className="motion-reduce:transition-none">
                <TableCell>
                  <span id={nameId} className="flex items-center gap-2 font-medium">
                    <Icon className="size-5 text-muted-foreground" />
                    {file.name}
                  </span>
                </TableCell>
                <TableCell>{file.owner}</TableCell>
                <TableCell>{file.modified}</TableCell>
                <TableCell>{file.size}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {star(file.name, nameId)}
                    <MoreActions name={file.name} nameId={nameId} actions={["下载", "分享", "重命名"]} />
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </RecordTable>
      </Card>
    )
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((file, index) => {
        const nameId = `${fileId}-${index}`
        const Icon = types[file.type]
        return (
          <Card key={file.name} size="sm" className={clickableCard}>
            <CardContent>
              <div className="relative grid h-36 place-items-center rounded-lg bg-muted/50 text-muted-foreground">
                <Icon className="size-12" />
                <div className="absolute top-2 right-2 z-10 text-foreground">{star(file.name, nameId)}</div>
                <div className="absolute inset-x-3 bottom-3 flex justify-between text-xs">
                  <span>{file.type}</span>
                  {file.size}
                </div>
              </div>
            </CardContent>
            <CardHeader>
              <CardTitle className="break-all">
                <button id={nameId} type="button" className={stretchedAction} onClick={() => toast(`演示操作 · 打开 ${file.name}`)}>
                  {file.name}
                </button>
              </CardTitle>
              <CardDescription className="text-xs">
                由 {file.owner} 于 {file.modified} 修改
              </CardDescription>
              <CardAction className="relative z-10">
                <MoreActions name={file.name} nameId={nameId} actions={["下载", "分享", "重命名"]} />
              </CardAction>
            </CardHeader>
          </Card>
        )
      })}
    </div>
  )
}

export default function FilesPage() {
  const { folder: folderName } = useParams()
  const [view, setView] = useState("grid")
  const [sort, setSort] = useState("最近修改")
  const [stars, setStars] = useState(
    () => new Set<string>(files.filter((file) => file.starred).map((file) => file.name)),
  )

  function toggle(name: string) {
    setStars((previous) => {
      const next = new Set(previous)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  if (folderName && !folders.some((item) => item.name === folderName)) {
    return (
      <>
        <PageHeader title="文件夹不存在" backTo="/examples/files" backLabel="返回文件列表" />
        <ListEmpty icon={FolderOpen} title="未找到此文件夹" description="请返回文件列表，选择其他文件夹。" />
      </>
    )
  }

  return (
    <FileBrowser
      key={folderName}
      folderName={folderName}
      view={view}
      setView={setView}
      sort={sort}
      setSort={setSort}
      stars={stars}
      toggle={toggle}
    />
  )
}

function FileBrowser({ folderName, view, setView, sort, setSort, stars, toggle }: {
  folderName?: string
  view: string
  setView: (view: string) => void
  sort: string
  setSort: (sort: string) => void
  stars: Set<string>
  toggle: (name: string) => void
}) {
  const [query, setQuery] = useState("")
  const [type, setType] = useState<string | null>(null)
  const [folder, setFolder] = useState<string | null>(null)
  const [star, setStar] = useState<string | null>(null)
  const currentFolder = folderName ?? folder
  const scopedFiles = currentFolder ? files.filter((file) => file.folder === currentFolder) : files
  const term = query.trim().toLowerCase()
  const matches = (name: string) => name.toLowerCase().includes(term)
  const visibleFolders = !type && !currentFolder && !star ? folders.filter((item) => matches(item.name)) : []
  const visibleFiles = scopedFiles.filter(
    (file) =>
      matches(file.name) &&
      (!type || file.type === type) &&
      (!star || stars.has(file.name) === (star === "已加星标")),
  )
  if (sort === "名称") {
    visibleFiles.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))
    visibleFolders.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))
  }

  function upload() {
    toast("演示操作 · 上传")
  }

  function resetFilters() {
    setType(null)
    setFolder(null)
    setStar(null)
  }

  return (
    <div className="grid min-w-0 gap-4">
      <PageHeader
        title={folderName ?? "文件列表"}
        backTo={folderName ? "/examples/files" : undefined}
        backLabel="返回文件列表"
        description="整理和查找海信项目资料。数据为模拟数据。"
        actions={
          <>
            <Button variant="outline" onClick={() => toast("演示操作 · 新建文件夹")}>
              <FolderPlus />
              新建文件夹
            </Button>
            <Button onClick={upload}>
              <Upload />
              上传
            </Button>
          </>
        }
      />
      <FilterToolbar
        fields={[
          { id: "file-type", label: "文件类型", options: Object.keys(types), value: type, setValue: setType },
          ...(!folderName ? [{ id: "file-folder", label: "文件夹", options: folders.map(({ name }) => name), value: folder, setValue: setFolder }] : []),
          { id: "file-star", label: "星标", options: ["已加星标", "未加星标"], value: star, setValue: setStar },
        ]}
        onReset={resetFilters}
        search={{ id: "file-search", label: folderName ? "搜索文件" : "搜索文件和文件夹", value: query, onChange: setQuery }}
      >
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline"><ArrowDownWideNarrow aria-hidden="true" />排序</Button>} />
          <DropdownMenuContent align="start">
            <DropdownMenuRadioGroup aria-label="排序方式" value={sort} onValueChange={setSort}>
              <DropdownMenuRadioItem value="最近修改">最近修改</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="名称">名称</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </FilterToolbar>
      {visibleFolders.length > 0 && <FolderGrid items={visibleFolders} />}
      {visibleFiles.length > 0 && (
        <section className={cn("min-w-0 space-y-2", visibleFolders.length > 0 && "mt-2")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-medium">全部文件</h2>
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
      {folderName && !scopedFiles.length ? (
        <ListEmpty icon={FolderOpen} title="此文件夹暂无文件" description="上传文件后，可以在这里查看和管理文件。">
          <Button size="sm" onClick={upload}><Upload aria-hidden="true" />上传</Button>
        </ListEmpty>
      ) : !visibleFiles.length && !visibleFolders.length && (
        <NoResults
          reset={() => {
            setQuery("")
            resetFilters()
          }}
        />
      )}
    </div>
  )
}
