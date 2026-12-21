import type { PanelView } from "@/agent-ui/immersive/contracts"

export type { ArtifactTarget, ImageView, PanelView, SearchResult, VideoView } from "@/agent-ui/immersive/contracts"
export type MediaView = Extract<import("@/agent-ui/immersive/contracts").ArtifactTarget, { type: "image" | "video" }>

/** 用制品标识重置切换前的容器状态。 */
export function panelViewKey(view: PanelView): string {
  if (view.type === "search-results") return `search-results:${view.query}`
  if (view.type === "browser") return `browser:${view.url}`
  return `file-preview:${view.fileName}`
}
