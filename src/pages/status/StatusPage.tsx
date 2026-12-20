import { Clock, FileQuestion, ShieldX, type LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

type Status = { icon: LucideIcon; code?: string; title: string; description: string }

const statuses = {
  forbidden: { icon: ShieldX, code: "403", title: "没有访问权限", description: "你的账号暂未开通此页面的权限，请联系管理员申请。" },
  "coming-soon": { icon: Clock, title: "功能即将上线", description: "该功能正在建设中，上线后会通过消息通知你。" },
  "not-found": { icon: FileQuestion, code: "404", title: "页面不存在", description: "链接可能已失效，或页面已被移除。" },
} satisfies Record<string, Status>

export function StatusPage({ type }: { type: keyof typeof statuses }) {
  const { icon: Icon, title, description, ...rest } = statuses[type] as Status
  return (
    <div className="flex flex-col items-center py-16 text-center md:py-24">
      <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
        <Icon aria-hidden="true" className="size-7" />
      </div>
      {rest.code && <p className="mt-6 text-sm font-medium tabular-nums text-muted-foreground">错误代码 {rest.code}</p>}
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild><Link to="/">返回仪表板</Link></Button>
        {type === "forbidden" && <Button asChild variant="outline"><Link to="/examples/settings">查看账号设置</Link></Button>}
      </div>
    </div>
  )
}
