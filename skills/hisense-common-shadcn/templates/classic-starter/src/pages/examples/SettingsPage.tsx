import { zodResolver } from "@hookform/resolvers/zod"
import { LoaderCircle } from "lucide-react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod/v4"
import { PageHeader } from "@/components/layout/PageHeader"
import { RequiredMark } from "@/components/layout/RequiredMark"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { departments } from "./projects"

const schema = z.object({
  name: z.string().trim().min(1, "请输入姓名").max(20, "姓名最多 20 个字符"),
  email: z.string().trim().min(1, "请输入邮箱").pipe(z.email("请输入有效的邮箱地址")),
  phone: z.string().trim().refine((value) => value === "" || /^1\d{10}$/.test(value), "请输入 11 位手机号"),
  department: z.string(),
  bio: z.string().trim().max(200, "个人简介最多 200 个字符"),
  notifyEmail: z.boolean(),
  notifyTask: z.boolean(),
  notifyWeekly: z.boolean(),
  verification: z.enum(["none", "sms", "app"]),
  sessionTimeout: z.string(),
  notifyNewDevice: z.boolean(),
})

type Values = z.infer<typeof schema>

const defaults: Values = {
  name: "王晓明",
  email: "wangxm@example.com",
  phone: "",
  department: "客户服务",
  bio: "",
  notifyEmail: true,
  notifyTask: true,
  notifyWeekly: false,
  verification: "sms",
  sessionTimeout: "60",
  notifyNewDevice: true,
}

const profileFields: (keyof Values)[] = ["name", "email", "phone", "department", "bio"]

export function SettingsPage() {
  const [tab, setTab] = useState("profile")
  const { register, control, handleSubmit, reset, formState: { errors, isDirty, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  })

  async function save(values: Values) {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 700))
    reset(values)
    toast.success("设置已保存", { description: "本次保存用于演示。" })
  }

  function error(field: keyof Values) {
    const message = errors[field]?.message
    return message ? <p id={`${field}-error`} role="alert" className="text-sm font-medium text-destructive">{message}</p> : null
  }

  function describedBy(field: keyof Values) {
    return errors[field] ? `${field}-error` : undefined
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="系统设置"
        description="管理个人资料、通知方式和账号安全。带 * 的为必填项，保存使用模拟数据。"
        actions={
          <>
            {!isDirty && <span className="hidden text-sm text-muted-foreground lg:inline">暂无未保存的更改</span>}
            <Button type="button" variant="outline" disabled={!isDirty || isSubmitting} onClick={() => reset()}>放弃更改</Button>
            <Button type="submit" form="settings-form" disabled={!isDirty || isSubmitting}>
              {isSubmitting && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
              {isSubmitting ? "保存中…" : "保存更改"}
            </Button>
          </>
        }
      />
      <form
        id="settings-form"
        noValidate
        aria-busy={isSubmitting}
        onSubmit={handleSubmit(save, (invalid) => {
          // Jump to the tab that holds the first error so it is not hidden.
          if (profileFields.some((field) => field in invalid)) setTab("profile")
        })}
        className="space-y-6"
      >
        <Tabs value={tab} onValueChange={setTab} className="flex-col">
          <TabsList className="h-8">
            <TabsTrigger value="profile">个人资料</TabsTrigger>
            <TabsTrigger value="notifications">通知</TabsTrigger>
            <TabsTrigger value="security">安全</TabsTrigger>
          </TabsList>
          <TabsContent value="profile" keepMounted>
            <Card className="shadow-none">
              <CardHeader>
                <CardTitle>个人资料</CardTitle>
                <CardDescription>这些信息会显示在项目成员列表中。</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="settings-name"><span>姓名<RequiredMark /></span></Label>
                  <Input id="settings-name" required autoComplete="name" aria-invalid={!!errors.name} aria-describedby={describedBy("name")} {...register("name")} />
                  {error("name")}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="settings-email"><span>邮箱<RequiredMark /></span></Label>
                  <Input id="settings-email" required type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={describedBy("email")} {...register("email")} />
                  {error("email")}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="settings-phone">手机号</Label>
                  <Input id="settings-phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="11 位手机号" aria-invalid={!!errors.phone} aria-describedby={describedBy("phone")} {...register("phone")} />
                  {error("phone")}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="settings-department">所属部门</Label>
                  <Controller control={control} name="department" render={({ field }) => (
                    <Select items={departments.map((label) => ({ value: label, label }))} value={field.value} onValueChange={(value) => field.onChange(value)}>
                      <SelectTrigger className="w-full" id="settings-department" onBlur={field.onBlur}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {departments.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  )} />
                </div>
                <div className="col-span-full space-y-2">
                  <Label htmlFor="settings-bio">个人简介</Label>
                  <Textarea id="settings-bio" rows={3} placeholder="介绍你的职责或擅长领域" aria-invalid={!!errors.bio} aria-describedby={describedBy("bio")} {...register("bio")} />
                  {error("bio")}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="notifications" keepMounted>
            <Card className="shadow-none">
              <CardHeader>
                <CardTitle>通知</CardTitle>
                <CardDescription>选择需要接收的消息。</CardDescription>
              </CardHeader>
              <CardContent className="divide-y">
                <SwitchRow control={control} name="notifyEmail" label="邮件通知" description="项目状态变化时发送邮件。" />
                <SwitchRow control={control} name="notifyTask" label="任务提醒" description="任务截止前一天提醒。" />
                <SwitchRow control={control} name="notifyWeekly" label="项目周报" description="每周一汇总负责项目的进展。" />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="security" keepMounted>
            <Card className="shadow-none">
              <CardHeader>
                <CardTitle>安全</CardTitle>
                <CardDescription>登录验证与会话设置。</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <fieldset className="space-y-3">
                  <legend className="text-sm font-medium">二次验证方式</legend>
                  <Controller control={control} name="verification" render={({ field }) => (
                    <RadioGroup value={field.value} onValueChange={(value) => field.onChange(value)} className="gap-3">
                      {[
                        { value: "none", label: "不启用" },
                        { value: "sms", label: "短信验证码" },
                        { value: "app", label: "身份验证器应用" },
                      ].map(({ value, label }) => (
                        <div key={value} className="flex items-center gap-2">
                          <RadioGroupItem aria-labelledby={`verification-${value}-label`} id={`verification-${value}`} value={value} />
                          <Label id={`verification-${value}-label`} htmlFor={`verification-${value}`} className="font-normal">{label}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )} />
                </fieldset>
                <div className="space-y-2 sm:w-60">
                  <Label htmlFor="settings-timeout">无操作自动退出</Label>
                  <Controller control={control} name="sessionTimeout" render={({ field }) => (
                    <Select items={{ "30": "30 分钟", "60": "1 小时", "240": "4 小时" }} value={field.value} onValueChange={(value) => field.onChange(value)}>
                      <SelectTrigger className="w-full" id="settings-timeout" onBlur={field.onBlur}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 分钟</SelectItem>
                        <SelectItem value="60">1 小时</SelectItem>
                        <SelectItem value="240">4 小时</SelectItem>
                      </SelectContent>
                    </Select>
                  )} />
                </div>
                <div className="border-t pt-6">
                  <SwitchRow control={control} name="notifyNewDevice" label="新设备登录提醒" description="在新设备登录时发送短信。" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </form>
    </div>
  )
}

type SwitchName = "notifyEmail" | "notifyTask" | "notifyWeekly" | "notifyNewDevice"

function SwitchRow({ control, name, label, description }: {
  control: ReturnType<typeof useForm<Values>>["control"]
  name: SwitchName
  label: string
  description: string
}) {
  const id = `settings-${name}`
  return (
    <div className="-mx-2 flex items-center justify-between gap-4 px-2 py-4 first:pt-0 last:pb-0 rounded-md transition-colors hover:bg-muted/50 motion-reduce:transition-none">
      <div className="space-y-1">
        <Label id={`${id}-label`} htmlFor={id}>{label}</Label>
        <p id={`${id}-description`} className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Controller control={control} name={name} render={({ field }) => (
        <Switch id={id} checked={field.value} onCheckedChange={(checked) => field.onChange(checked)} onBlur={field.onBlur} aria-labelledby={`${id}-label`} aria-describedby={`${id}-description`} />
      )} />
    </div>
  )
}
