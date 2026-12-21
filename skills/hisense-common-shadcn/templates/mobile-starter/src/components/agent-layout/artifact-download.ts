import type { PanelView } from "./panel-types"

export function downloadDocument(view: Extract<PanelView, { type: "file-preview" }>) {
  if (view.asset) {
    const link = document.createElement("a")
    link.href = view.asset.download
    link.download = view.fileName
    link.click()
    return
  }
  const url = URL.createObjectURL(new Blob([view.content], { type: "text/markdown;charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = /\.md$/i.test(view.fileName) ? view.fileName : `${view.fileName}.预览.md`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
