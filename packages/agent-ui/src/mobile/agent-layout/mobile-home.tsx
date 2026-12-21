import { FileText, History, MessageSquarePlus, Search, TabletSmartphone } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { HomePageActions } from "./agent-shell"

const entries = [
  { title: "写项目周报", description: "汇总进展和下一步计划", icon: FileText, draft: "整理本周项目进展并生成周报" },
  { title: "做行业调研", description: "收集资料并整理报告", icon: Search, draft: "帮我写个行业调研报告吧" },
  { title: "评审界面", description: "梳理体验问题和改进建议", icon: TabletSmartphone, draft: "帮我评审智能家居 App 的核心页面" },
]

export function MobileHome({ openSidebar, startNewConversation, hasAttention }: HomePageActions) {
  return (
    <div className="flex min-h-full flex-col gap-6 px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">工作台</h1>
        <div className="relative">
          <Button variant="outline" size="icon" className="size-12 rounded-full" aria-label={hasAttention ? "历史会话，有需要处理的对话" : "历史会话"} onClick={openSidebar}><History /></Button>
          {hasAttention && <span aria-hidden="true" className="pointer-events-none absolute top-1 right-1 size-2 rounded-full bg-destructive" />}
        </div>
      </header>
      <section className="grid gap-3" aria-label="办公任务">
        {entries.map(({ title, description, icon: Icon, draft }) => (
          <button key={title} type="button" className="flex min-h-16 items-center gap-3 rounded-2xl border bg-card px-4 py-3 text-left" onClick={() => startNewConversation(draft)}>
            <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
            <span className="grid gap-1">
              <span className="font-medium">{title}</span>
              <span className="text-sm text-muted-foreground">{description}</span>
            </span>
          </button>
        ))}
      </section>
      <Button className="mt-auto h-12 w-full" onClick={() => startNewConversation()}><MessageSquarePlus />进入新对话</Button>
    </div>
  )
}
