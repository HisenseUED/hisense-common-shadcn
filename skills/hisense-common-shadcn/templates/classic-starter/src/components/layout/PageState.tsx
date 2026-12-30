import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia } from "@/components/ui/empty"
import { cn } from "@/lib/utils"

const iconColors = {
  success: "bg-success/10 text-success-foreground",
  failure: "bg-destructive/10 text-destructive-foreground",
  neutral: "bg-muted text-foreground",
}

export function PageState({ code, icon: Icon, tone, title, description, children, actions }: {
  icon: LucideIcon
  code?: string
  tone?: "success" | "failure"
  title: string
  description: string
  children?: ReactNode
  actions: ReactNode
}) {
  return (
    <Empty className="gap-6 px-0 py-10 md:pt-[min(14dvh,7.5rem)]">
      <EmptyHeader className="max-w-md gap-3">
        <EmptyMedia className={cn("size-12 rounded-xl", iconColors[tone ?? "neutral"])}>
          <Icon className="size-6" aria-hidden="true" />
        </EmptyMedia>
        {code && <p className="text-sm font-medium tabular-nums text-muted-foreground">错误代码 {code}</p>}
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <EmptyDescription className="text-sm">{description}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="max-w-md gap-6">
        {children}
        <div className="flex flex-wrap justify-center gap-2">{actions}</div>
      </EmptyContent>
    </Empty>
  )
}
