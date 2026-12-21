/**
 * 独立面板的容器实现层：每种容器类型的操作栏与内容。
 * 注册表在 `panel-registry.ts`，示例数据在 `panel-data.ts`，框架壳层在 `artifact-panel.tsx`。
 */
import { useState, type ReactNode } from "react"
import { Download, Ellipsis, ExternalLink, Globe2, RotateCw, SquareArrowOutUpRight } from "lucide-react"

import { downloadDocument } from "./artifact-download"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { IconButton } from "./icon-button"
import { MarkdownContent } from "./markdown-content"
import type { PanelView, SearchResult } from "./panel-types"

/** 容器操作栏的一行外壳，统一高度与分割线 */
function ToolbarRow({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return <header aria-label={label} className={cn("flex h-12 shrink-0 items-center gap-2 border-b px-3", className)}>{children}</header>
}

/** 容器操作栏右侧的操作组，末尾统一带「更多操作」 */
function ToolbarActions({ children, actions }: { children?: ReactNode; actions?: ReactNode }) {
  return <div className="flex shrink-0 items-center gap-1">{children}{actions}</div>
}

export function SearchResultsToolbar({ view, actions }: { view: Extract<PanelView, { type: "search-results" }>; actions?: ReactNode }) {
  if (!actions) return <div className="shrink-0 border-b px-5 py-3"><p className="text-sm text-muted-foreground">找到 {view.results.length} 条相关结果</p></div>
  return <ToolbarRow><p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">找到 {view.results.length} 条相关结果</p><ToolbarActions actions={actions} /></ToolbarRow>
}

export function SearchResultsBody({ onNavigate, view }: { onNavigate: (view: PanelView) => void; view: Extract<PanelView, { type: "search-results" }> }) {
  return <div className="min-h-0 flex-1 overflow-y-auto">
    {view.results.map((result) => <SearchResultItem key={result.id} result={result} onClick={() => onNavigate({ type: "browser", title: result.title, url: result.url, description: result.description, source: result.source })} />)}
  </div>
}

function SearchResultItem({ onClick, result }: { onClick: () => void; result: SearchResult }) {
  return <button type="button" className="group flex w-full gap-3 border-b px-5 py-4 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" onClick={onClick}>
    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border bg-card text-muted-foreground"><Globe2 className="size-3.5" /></span>
    <span className="min-w-0 flex-1"><span className="flex items-center gap-2"><span className="truncate text-[15px] font-medium text-foreground">{result.title}</span><ExternalLink className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-60" /></span><span className="mt-1 block line-clamp-2 text-sm leading-5 text-muted-foreground">{result.description}</span><span className="mt-2 block truncate text-xs text-ring">{result.source} · {result.url.replace(/^https?:\/\//, "")}</span></span>
  </button>
}

function ContainerAction({ label, children, onClick }: { label: string; children: ReactNode; onClick: () => void }) {
  return <Tooltip>
    <TooltipTrigger render={<IconButton className="size-11 shrink-0" aria-label={label} onClick={onClick}>{children}</IconButton>} />
    <TooltipContent side="bottom">{label}</TooltipContent>
  </Tooltip>
}

function getWebUrl(value: string): URL | undefined {
  try {
    const url = new URL(value)
    if (url.protocol === "http:" || url.protocol === "https:") return url
  } catch {
    return undefined
  }
}

type BrowserView = Extract<PanelView, { type: "browser" }>

export function BrowserContainer({ view, actions }: { view: BrowserView; actions?: ReactNode }) {
  const [page, setPage] = useState(view)
  const relatedPages = view.related ?? []
  const [revision, setRevision] = useState(0)
  const url = getWebUrl(page.url)
  const previewKey = `${page.url}:${revision}`
  return <>
    <ToolbarRow label="浏览器导航" className="min-h-[max(48px,3rem)] gap-1 pr-3 pl-4">
      <h2 className="artifact-panel-title min-w-0 flex-1">{page.title}</h2>
      <ToolbarActions actions={actions}>
        <DropdownMenu>
          <DropdownMenuTrigger render={<IconButton aria-label="更多操作" className="size-[max(44px,2.75rem)] shrink-0"><Ellipsis className="size-6" /></IconButton>} />
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem className="min-h-[44px]" onClick={() => setRevision((value) => value + 1)}><RotateCw className="size-5" />刷新</DropdownMenuItem>
            <DropdownMenuItem className="min-h-[44px]" disabled={!url} onClick={() => { if (url) window.open(url.href, "_blank", "noopener,noreferrer") }}><SquareArrowOutUpRight className="size-5" />在浏览器打开</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ToolbarActions>
    </ToolbarRow>
    <div key={previewKey} className="min-h-0 flex-1 overflow-y-auto px-6 py-8">
      <h2 className="mb-4 text-xl font-semibold">{page.title}</h2>
      <p className="mb-4 text-xs text-muted-foreground">本地演示页面</p>
      {page.description && <MarkdownContent>{page.description}</MarkdownContent>}
      {relatedPages.filter(item => item.url !== page.url).length > 0 && <nav aria-label="相关页面" className="mt-6 flex flex-wrap gap-3 border-t pt-4">
        {relatedPages.filter(item => item.url !== page.url).map(item =>
          <button key={item.url} className="min-h-11 text-sm text-info-foreground underline" onClick={() => setPage(item)}>{item.title}</button>
        )}
      </nav>}
    </div>
  </>
}

export function FilePreviewToolbar({ view, actions }: { view: Extract<PanelView, { type: "file-preview" }>; actions?: ReactNode }) {
  return <ToolbarRow className="bg-background px-4">
    <span className="artifact-panel-title min-w-0 flex-1">{view.fileName}</span>
    <ToolbarActions actions={actions}><ContainerAction label="下载文档" onClick={() => downloadDocument(view)}><Download className="size-6" /></ContainerAction></ToolbarActions>
  </ToolbarRow>
}

export function FilePreviewBody({ view }: { view: Extract<PanelView, { type: "file-preview" }> }) {
  if (view.asset) return <iframe title={view.fileName} src={view.asset.preview} className="min-h-0 w-full flex-1 border-0" />
  return <div className="min-h-0 flex-1 overflow-y-auto bg-background"><article className="min-h-full w-full px-4 py-6 sm:px-6"><MarkdownContent>{view.content}</MarkdownContent></article></div>
}
