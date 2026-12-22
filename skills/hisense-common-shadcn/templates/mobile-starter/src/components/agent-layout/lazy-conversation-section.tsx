import { lazy, Suspense } from "react"

import type { ConversationSectionProps } from "./conversation-section"

const Section = lazy(() => import("./conversation-section").then(({ ConversationSection }) => ({ default: ConversationSection })))

// 保留外壳和会话标题，只有进入会话后才需要消息流、澄清表单和操作区。
export function LazyConversationSection(props: ConversationSectionProps) {
  return (
    <Suspense fallback={<div role="status" className="grid min-h-0 flex-1 place-items-center text-sm text-muted-foreground">正在加载对话…</div>}>
      <Section {...props} />
    </Suspense>
  )
}
