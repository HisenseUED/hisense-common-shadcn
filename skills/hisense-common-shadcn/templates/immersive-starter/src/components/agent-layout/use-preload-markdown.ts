import { useEffect } from "react"

export const loadMarkdownRenderer = () => import("./markdown-renderer")

export function usePreloadMarkdown() {
  useEffect(() => {
    // 预加载失败时留给实际打开会话的动态导入重试。
    const preload = () => { void loadMarkdownRenderer().catch(() => undefined) }
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(preload)
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(preload, 1000)
    return () => window.clearTimeout(id)
  }, [])
}
