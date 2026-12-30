import { Clock, FileQuestion, ShieldX } from "lucide-react"
import { Link } from "react-router-dom"
import { PageState } from "@/components/layout/PageState"
import { Button } from "@/components/ui/button"

const statuses = {
  forbidden: { icon: ShieldX, code: "403", title: "没有访问权限", description: "你的账号暂未开通此页面的权限，请联系管理员申请。" },
  "coming-soon": { icon: Clock, title: "功能即将上线", description: "该功能正在建设中，上线后会通过消息通知你。" },
  "not-found": { icon: FileQuestion, code: "404", title: "页面不存在", description: "链接可能已失效，或页面已被移除。" },
}

export function StatusPage({ type }: { type: keyof typeof statuses }) {
  return (
    <PageState
      {...statuses[type]}
      actions={
        <>
          <Button nativeButton={false} render={<Link role="link" to="/" />}>返回仪表板</Button>
          {type === "forbidden" && (
            <Button variant="outline" nativeButton={false} render={<Link role="link" to="/examples/settings" />}>
              查看账号设置
            </Button>
          )}
        </>
      }
    />
  )
}
