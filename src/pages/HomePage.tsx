import { ArrowRight, List, SquarePen } from "lucide-react"
import { Link } from "react-router-dom"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { APP_NAME } from "@/config/app"

const examples = [
  { to: "/examples/list", title: "列表示例", description: "搜索、筛选和分页浏览数据，查看各类反馈状态。", icon: List },
  { to: "/examples/form", title: "表单示例", description: "体验字段校验、提交反馈与返回流程。", icon: SquarePen },
]

export function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-xl border bg-secondary px-6 py-12 text-secondary-foreground md:px-12 md:py-16">
        <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">{APP_NAME}</h1>
        <p className="mt-4 max-w-xl leading-7">面向尚未建立产品设计系统的新产品，提供基础组件和交互示例，帮助设计师与体验设计 Agent 快速搭建可交互原型。</p>
      </section>
      <section aria-labelledby="examples-heading" className="space-y-4">
        <h2 id="examples-heading" className="text-xl font-semibold">交互示例</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {examples.map(({ to, title, description, icon: Icon }) => (
            <Card key={to}>
              <CardHeader>
                <Icon aria-hidden="true" className="mb-3 size-6 text-primary" />
                <CardTitle><Link to={to} className="text-link inline-flex items-center gap-2 rounded-sm">{title}<ArrowRight aria-hidden="true" className="size-4" /></Link></CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
