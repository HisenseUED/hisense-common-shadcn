import { X } from "lucide-react"

import { IconButton } from "./icon-button"
import { panelContainers, type PanelContainer } from "./panel-registry"
import { panelViewKey, type PanelView } from "./panel-types"

type ArtifactPanelProps = {
  view: PanelView | null
  onClose: () => void
  onNavigate: (view: PanelView) => void
}

export function ArtifactPanel({ view, onClose, onNavigate }: ArtifactPanelProps) {
  if (!view) return null

  const { Body, Toolbar } = panelContainers[view.type] as PanelContainer
  const key = panelViewKey(view)
  const showToolbar = Toolbar
  const actions = <>
    <IconButton aria-label="关闭" className="size-11 shrink-0" onClick={onClose}><X className="size-6" /></IconButton>
  </>

  return <aside aria-label="独立面板" className="flex h-full min-w-0 flex-1 flex-col bg-background">
    {view.type === "browser" ? <panelContainers.browser.Body key={key} view={view} actions={actions} onNavigate={onNavigate} /> : <>
      {showToolbar ? <Toolbar view={view} actions={actions} /> : <header className="flex min-h-12 shrink-0 items-center gap-2 border-b px-4">
        <span className={`min-w-0 flex-1 ${view.type === "file-preview" ? "artifact-panel-title" : "truncate text-sm font-medium"}`}>{view.type === "file-preview" ? view.fileName : view.title}</span>
        {actions}
      </header>}
      <Body key={key} view={view} onNavigate={onNavigate} />
    </>}
  </aside>
}
