import { zodResolver } from "@hookform/resolvers/zod"
import { LoaderCircle } from "lucide-react"
import { useForm } from "react-hook-form"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod/v4"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { PageHeader } from "@/components/layout/PageHeader"
import { RequiredMark } from "@/components/layout/RequiredMark"
import { findProject, type Project } from "./projects"

const schema = z.object({
  name: z.string().trim().min(1, "请输入项目名称").max(60, "项目名称最多 60 个字符"),
  email: z.string().trim().min(1, "请输入联系人邮箱").pipe(z.email("请输入有效的邮箱地址")),
  description: z.string().trim().max(200, "项目说明最多 200 个字符"),
})

type FormValues = z.infer<typeof schema>

export function FormPage() {
  const [params] = useSearchParams()
  const project = findProject(params.get("project"))
  const { state } = useLocation()
  const from = state?.returnTo
  const cancelTo = from === "/" || from === "/examples/list" ? from : project ? `/examples/projects/${project.id}` : "/examples/list"
  return <ProjectForm key={project?.id ?? "new"} project={project} cancelTo={cancelTo} />
}

function ProjectForm({ project, cancelTo }: { project?: Project; cancelTo: string }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: project?.name ?? "", email: project?.email ?? "", description: project?.description ?? "" },
  })

  async function submit() {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 700))
    toast.success("项目已提交", { description: "本次提交用于演示。" })
  }

  return (
    <div className="space-y-6">
      <PageHeader title={project ? "编辑项目" : "新建项目"} description="填写项目名称与联系人邮箱。带 * 的为必填项，提交使用模拟数据。" />
      <Card className="py-0 shadow-none">
        <CardContent className="p-5 md:p-6">
          <form noValidate onSubmit={handleSubmit(submit)} aria-busy={isSubmitting} className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="project-name"><span>项目名称<RequiredMark /></span></Label>
              <Input id="project-name" placeholder="例如，客户服务工作台" required aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} {...register("name")} />
              {errors.name && <p id="name-error" role="alert" className="text-sm font-medium text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-email"><span>联系人邮箱<RequiredMark /></span></Label>
              <Input id="project-email" type="email" autoComplete="email" placeholder="name@example.com" required aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
              {errors.email && <p id="email-error" role="alert" className="text-sm font-medium text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="project-description">项目说明</Label>
              <Textarea id="project-description" rows={4} placeholder="简要描述项目目标" aria-invalid={!!errors.description} aria-describedby={errors.description ? "description-error" : undefined} {...register("description")} />
              {errors.description && <p id="description-error" role="alert" className="text-sm font-medium text-destructive">{errors.description.message}</p>}
            </div>
            <div className="col-span-full flex flex-wrap gap-3">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
                {isSubmitting ? "提交中…" : "提交项目"}
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link role="link" to={cancelTo} />}>取消</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
