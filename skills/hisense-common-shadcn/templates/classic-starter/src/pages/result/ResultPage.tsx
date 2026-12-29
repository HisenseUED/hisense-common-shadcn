import { CircleCheck, CircleX } from "lucide-react"
import { Link } from "react-router-dom"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const summary = [
  { label: "提交编号", value: "FORM-20261228-001" },
  { label: "提交时间", value: "2026 年 12 月 28 日 10:30" },
  { label: "当前状态", value: "待审批" },
]
const reasons = ["邮箱地址格式不正确。", "验证码已过期，请重新获取。"]

export default function ResultPage({ type }: { type: "success" | "failure" }) {
  const success = type === "success"
  const Icon = success ? CircleCheck : CircleX
  const color = success ? "bg-success/10 text-success-foreground" : "bg-destructive/10 text-destructive-foreground"
  return (
    <div className="flex flex-col items-center gap-6 py-16 md:py-24">
      <div className={`flex size-14 items-center justify-center rounded-[50%] ${color}`}>
        <Icon className="size-7" aria-hidden="true" />
      </div>
      <div className="max-w-md text-center">
        <PageHeader
          placement="body"
          title={success ? "提交成功" : "提交失败"}
          description={success
            ? "表单已提交，审批结果会通过消息通知你。本页为演示。"
            : "部分信息未通过校验，请修改后重新提交。本页为演示。"}
        />
      </div>
      <Card className="w-full max-w-md bg-muted shadow-none">
        <CardHeader>
          <CardTitle>{success ? "提交摘要" : "失败原因"}</CardTitle>
        </CardHeader>
        <CardContent>
          {success ? (
            <dl className="space-y-3">
              {summary.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="text-right tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <ul className="list-disc space-y-2 pl-5">
              {reasons.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
          )}
        </CardContent>
      </Card>
      <div className="flex flex-wrap justify-center gap-3">
        <Button nativeButton={false} render={<Link role="link" to={success ? "/" : "/examples/basic-form"} />}>
          {success ? "返回仪表板" : "返回修改"}
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link role="link" to={success ? "/examples/basic-form" : "/"} />}>
          {success ? "再填一份" : "返回仪表板"}
        </Button>
      </div>
    </div>
  )
}
