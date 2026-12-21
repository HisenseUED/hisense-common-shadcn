import { zodResolver } from "@hookform/resolvers/zod"
import { Eye, EyeOff, LoaderCircle } from "lucide-react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod/v4"
import { IconButton } from "@/components/icon-button"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { APP_NAME } from "@/config/app"

const schema = z.object({
  account: z.string().trim().min(1, "请输入工号或邮箱"),
  password: z.string().min(1, "请输入密码").min(6, "密码至少 6 位"),
  remember: z.boolean(),
})

type Values = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { account: "", password: "", remember: true },
  })

  async function login() {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 700))
    toast.success("登录成功", { description: "演示登录，不校验真实账号。" })
    navigate("/")
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-center gap-3 self-center">
          <img src={`${import.meta.env.BASE_URL}hisense-logo.svg`} alt="Hisense" className="w-[88px]" />
          <span className="border-l pl-3 font-semibold">{APP_NAME}</span>
        </div>
        <Card className="shadow-none">
          <CardHeader className="text-center">
            <CardTitle><h1 className="text-2xl font-semibold tracking-tight">登录</h1></CardTitle>
            <CardDescription>使用工号或企业邮箱登录</CardDescription>
          </CardHeader>
          <CardContent>
            <form noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(login)} className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="login-account">工号或邮箱</Label>
                <Input id="login-account" autoComplete="username" placeholder="例如，H123456" aria-invalid={!!errors.account} aria-describedby={errors.account ? "account-error" : undefined} {...register("account")} />
                {errors.account && <p id="account-error" role="alert" className="text-sm font-medium text-destructive">{errors.account.message}</p>}
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="login-password">密码</Label>
                  <Button type="button" variant="link" size="xs" className="ml-auto" onClick={() => toast.info("请联系管理员重置密码", { description: "演示页面，不发送重置邮件。" })}>
                    忘记密码？
                  </Button>
                </div>
                <div className="relative">
                  <Input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" className="pr-10" aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined} {...register("password")} />
                  <IconButton type="button" variant="ghost" className="absolute right-0 top-0" label={showPassword ? "隐藏密码" : "显示密码"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </IconButton>
                </div>
                {errors.password && <p id="password-error" role="alert" className="text-sm font-medium text-destructive">{errors.password.message}</p>}
              </div>
              <div className="flex items-center gap-2">
                <Controller control={control} name="remember" render={({ field }) => (
                  <Checkbox className="shadow-none" id="login-remember" aria-labelledby="login-remember-label" checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} />
                )} />
                <Label id="login-remember-label" htmlFor="login-remember" className="font-normal">7 天内自动登录</Label>
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
                {isSubmitting ? "登录中…" : "登录"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="text-balance text-center text-xs text-muted-foreground">本页面为原型演示，输入任意账号和 6 位以上密码即可进入。</p>
      </div>
    </main>
  )
}
