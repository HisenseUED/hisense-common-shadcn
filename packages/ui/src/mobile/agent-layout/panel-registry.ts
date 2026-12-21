import type { ComponentType, ReactNode } from "react"

import { BrowserContainer, FilePreviewBody, FilePreviewToolbar, SearchResultsBody, SearchResultsToolbar } from "./panel-containers"
import type { PanelView } from "./panel-types"

/**
 * 独立面板的容器注册表。
 *
 * 框架壳层（`artifact-panel.tsx`）只负责 外框、标题栏和全局操作，
 * 每种容器类型的操作栏和内容都由这里注册。
 * 新增一种容器类型：在 `panel-types.ts` 扩展 `PanelView`，在 `panel-containers.tsx` 写实现，再补一条注册即可。
 */
export type PanelContainer<V extends PanelView = PanelView> = {
  /** 容器自己的操作栏：放类型相关操作及全局操作 */
  Toolbar?: ComponentType<{ view: V; actions?: ReactNode }>
  Body: ComponentType<{ view: V; actions?: ReactNode; onNavigate: (view: PanelView) => void }>
}

type PanelContainerRegistry = { [K in PanelView["type"]]: PanelContainer<Extract<PanelView, { type: K }>> }

export const panelContainers: PanelContainerRegistry = {
  "search-results": { Toolbar: SearchResultsToolbar, Body: SearchResultsBody },
  browser: { Body: BrowserContainer },
  "file-preview": { Toolbar: FilePreviewToolbar, Body: FilePreviewBody },
}
