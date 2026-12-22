import { lazy, Suspense, useEffect, type ComponentProps } from "react"
import { X } from "lucide-react"

import { IconButton } from "./icon-button"

const Panel = lazy(() => import("./artifact-panel").then(({ ArtifactPanel }) => ({ default: ArtifactPanel })))
const Viewer = lazy(() => import("./image-viewer").then(({ ImageViewer }) => ({ default: ImageViewer })))

function PanelSkeleton(props: { onClose: () => void; hideTabs?: boolean; view?: unknown }) {
  const mobile = "view" in props
  const showTabs = !mobile && !props.hideTabs
  return (
    <aside aria-label="独立面板" aria-busy="true" className="flex h-full min-w-0 flex-1 flex-col bg-background">
      <div className={`flex shrink-0 items-center justify-between border-b px-4 ${showTabs ? "h-13" : "h-12"}`}>
        <span role="status" className="text-sm text-muted-foreground">正在加载预览…</span>
        <IconButton aria-label="关闭" className={mobile ? "size-11" : undefined} onClick={props.onClose}><X /></IconButton>
      </div>
      <div className="space-y-4 p-6" aria-hidden="true">
        <div className="h-6 w-1/3 rounded bg-muted" />
        <div className="h-4 rounded bg-muted" />
        <div className="h-4 w-2/3 rounded bg-muted" />
      </div>
    </aside>
  )
}

export function ArtifactPanel(props: ComponentProps<typeof Panel>) {
  return (
    <Suspense fallback={<PanelSkeleton {...props} />}>
      <Panel {...props} />
    </Suspense>
  )
}

export function MediaFallback({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") onClose() }
    window.addEventListener("keydown", close)
    return () => window.removeEventListener("keydown", close)
  }, [onClose])

  return (
    <button type="button" aria-label="关闭预览" onClick={onClose} className="fixed inset-0 z-60 mx-auto grid size-full max-w-[var(--mobile-design-width,100%)] place-items-center bg-black/80 text-white backdrop-blur-sm">
      <span role="status">正在加载媒体…</span>
    </button>
  )
}

export function ImageViewer(props: ComponentProps<typeof Viewer>) {
  return (
    <Suspense fallback={<MediaFallback onClose={props.onClose} />}>
      <Viewer {...props} />
    </Suspense>
  )
}
