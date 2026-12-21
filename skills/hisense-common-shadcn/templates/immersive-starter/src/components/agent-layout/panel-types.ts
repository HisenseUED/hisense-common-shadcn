import type { PanelView } from "@/agent-ui/immersive/contracts"

export type { ArtifactTarget, ImageView, PanelTab, PanelView, SearchResult } from "@/agent-ui/immersive/contracts"

/** 用于判断某个容器是否已经在 Tab 中打开，避免重复开同一个容器 */
export function panelViewKey(view: PanelView): string {
  if (view.type === "search-results") return `search-results:${view.query}`
  if (view.type === "browser") return `browser:${view.url}`
  return `file-preview:${view.fileName}`
}
