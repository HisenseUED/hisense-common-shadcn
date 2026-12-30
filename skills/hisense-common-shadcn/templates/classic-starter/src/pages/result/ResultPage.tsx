import { CircleCheck, CircleX } from "lucide-react"
import { Link } from "react-router-dom"
import { PageState } from "@/components/layout/PageState"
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
  return (
    <PageState
      icon={success ? CircleCheck : CircleX}
      tone={success ? "success" : "failure"}
      title={success ? "提交成功" : "提交失败"}
      description={success
        ? "表单已提交，审批结果会通过消息通知你。本页为演示。"
        : "部分信息未通过校验，请修改后重新提交。本页为演示。"}
      actions={
        <>
          <Button nativeButton={false} render={<Link role="link" to={success ? "/" : "/examples/basic-form"} />}>
            {success ? "返回仪表板" : "返回修改"}
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link role="link" to={success ? "/examples/basic-form" : "/"} />}>
            {success ? "再填一份" : "返回仪表板"}
          </Button>
        </>
      }
    >
      <Card className="w-full bg-muted text-left">
        <CardHeader>
          <CardTitle>{success ? "提交摘要" : "失败原因"}</CardTitle>
        </CardHeader>
        <CardContent>
          {success ? (
            <dl className="space-y-3">
              {summary.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 break-words text-right tabular-nums">{value}</dd>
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
    </PageState>
  )
}
