import { lazy, Suspense } from "react"

import { cn } from "../lib/utils"
import { loadMarkdownRenderer } from "./use-preload-markdown"

const MarkdownRenderer = lazy(loadMarkdownRenderer)

export function MarkdownContent({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("typeset", className)}>
      <Suspense fallback={<div className="whitespace-pre-wrap">{children}</div>}>
        <MarkdownRenderer>{children}</MarkdownRenderer>
      </Suspense>
    </div>
  )
}
