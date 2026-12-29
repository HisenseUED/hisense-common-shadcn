import { zodResolver } from "@hookform/resolvers/zod"
import { LoaderCircle } from "lucide-react"
import { useCallback, useLayoutEffect, useRef, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod/v4"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SheetContent } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RequiredMark } from "@/components/layout/RequiredMark"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { departments, ownerOptions, statuses, type Project, type ProjectFields, type ProjectStore } from "./projects"

const schema = z.object({
  name: z.string().trim().min(1, "请输入项目名称").max(60, "项目名称最多 60 个字符"),
  department: z.string().min(1, "请选择部门"),
  owner: z.string().min(1, "请选择负责人"),
  status: z.enum(statuses),
  progress: z.number({ error: "请输入进度" }).int("进度须为整数").min(0, "进度不能小于 0").max(100, "进度不能超过 100"),
  email: z.string().trim().min(1, "请输入联系人邮箱").pipe(z.email("请输入有效的邮箱地址")),
  description: z.string().trim().max(200, "项目说明最多 200 个字符"),
})

const selectFields = [
  { name: "department", label: "部门", options: departments },
  { name: "owner", label: "负责人", options: ownerOptions },
  { name: "status", label: "状态", options: statuses },
] as const

export function ProjectForm({ project, saveProject, onSaved, onCancel }: {
  project?: Project
  saveProject: ProjectStore["saveProject"]
  onSaved?: () => void
  onCancel: () => void
}) {
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProjectFields>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: project?.name ?? "",
      department: project?.department ?? "",
      owner: project?.owner ?? "",
      status: project?.status ?? "草稿",
      progress: project?.progress ?? 0,
      email: project?.email ?? "",
      description: project?.description ?? "",
    },
  })

  async function submit(fields: ProjectFields) {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 700))
    saveProject(fields, project)
    toast.success(project ? "项目已更新" : "项目已创建", { description: "本次操作用于演示。" })
    onSaved?.()
  }

  const [formElement, setFormElement] = useState<HTMLFormElement | null>(null)
  const [drawer, setDrawer] = useState(false)
  const focusedField = useRef<string | null>(null)
  const initialFocus = useCallback(() => focusedField.current ? document.getElementById(focusedField.current) : true, [])

  useLayoutEffect(() => {
    const form = formElement
    const fields = form?.querySelector("fieldset")
    if (!form || !fields || !form.parentElement) return
    const panel = form.parentElement

    const measure = () => {
      if (!form.isConnected || !form.offsetHeight) return
      // Count the full field height even when the drawer scrolls only its middle section.
      const padding = parseFloat(getComputedStyle(panel).paddingTop) * 2
      const height = form.offsetHeight + fields.scrollHeight - fields.clientHeight + padding
      const needsDrawer = height > Math.min(window.innerHeight * 0.8, 640)
      if (needsDrawer === drawer) return
      focusedField.current = fields.contains(document.activeElement) ? document.activeElement?.id ?? null : null
      setDrawer(needsDrawer)
    }

    const observer = new ResizeObserver(measure)
    observer.observe(form)
    observer.observe(fields)
    for (const field of fields.children) observer.observe(field)
    window.addEventListener("resize", measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [drawer, formElement])

  const form = (
    <form ref={setFormElement} noValidate onSubmit={handleSubmit(submit)} aria-busy={isSubmitting} className="flex min-h-0 flex-col gap-4">
      <DialogHeader>
        <DialogTitle>{project ? "编辑项目" : "新建项目"}</DialogTitle>
        <DialogDescription>
          {project ? "修改项目信息后，点击「保存修改」。" : "项目编号和最近更新时间将在创建时自动生成。"}
        </DialogDescription>
      </DialogHeader>
      <fieldset
        disabled={isSubmitting}
        className={drawer
          ? "grid min-h-0 min-w-0 gap-4 overflow-y-auto -m-1 p-1 sm:grid-cols-2"
          : "grid min-w-0 gap-4 sm:grid-cols-2"}
      >
        <div className="space-y-2">
          <Label htmlFor="project-name"><span>项目名称<RequiredMark /></span></Label>
          <Input id="project-name" placeholder="例如，客户服务工作台" required aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} {...register("name")} />
          {errors.name && <p id="name-error" role="alert" className="text-sm font-medium text-destructive">{errors.name.message}</p>}
        </div>
        {project && (
          <div className="space-y-2">
            <Label htmlFor="project-id">项目编号</Label>
            <Input id="project-id" value={project.id} readOnly />
          </div>
        )}
        {selectFields.map(({ name, label, options }) => (
          <div key={name} className="flex flex-col gap-2">
            <Label htmlFor={`project-${name}`}><span>{label}<RequiredMark /></span></Label>
            <Controller control={control} name={name} render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange} items={options.map((value) => ({ value, label: value }))} required>
                <SelectTrigger
                  id={`project-${name}`}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  className="w-full"
                  aria-invalid={!!errors[name]}
                  aria-describedby={errors[name] ? `${name}-error` : undefined}
                >
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {options.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}
                </SelectContent>
              </Select>
            )} />
            {errors[name] && <p id={`${name}-error`} role="alert" className="text-sm font-medium text-destructive">{errors[name].message}</p>}
          </div>
        ))}
        <div className="space-y-2">
          <Label htmlFor="project-progress"><span>进度（%）<RequiredMark /></span></Label>
          <Input id="project-progress" type="number" min={0} max={100} step={1} required
            aria-invalid={!!errors.progress} aria-describedby={errors.progress ? "progress-error" : undefined}
            {...register("progress", { valueAsNumber: true })}
          />
          {errors.progress && <p id="progress-error" role="alert" className="text-sm font-medium text-destructive">{errors.progress.message}</p>}
        </div>
        {project && (
          <div className="space-y-2">
            <Label htmlFor="project-updated">最近更新时间</Label>
            <Input id="project-updated" value={project.updated} readOnly />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="project-email"><span>联系人邮箱<RequiredMark /></span></Label>
          <Input id="project-email" type="email" autoComplete="email" placeholder="name@example.com" required aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} {...register("email")} />
          {errors.email && <p id="email-error" role="alert" className="text-sm font-medium text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="project-description">项目说明</Label>
          <Textarea id="project-description" rows={3} placeholder="简要描述项目目标" aria-invalid={!!errors.description} aria-describedby={errors.description ? "description-error" : undefined} {...register("description")} />
          {errors.description && <p id="description-error" role="alert" className="text-sm font-medium text-destructive">{errors.description.message}</p>}
        </div>
      </fieldset>
      <DialogFooter>
        <Button variant="outline" type="button" disabled={isSubmitting} onClick={onCancel}>取消</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
          {isSubmitting ? "提交中…" : project ? "保存修改" : "创建项目"}
        </Button>
      </DialogFooter>
    </form>
  )

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onCancel() }}>
      {drawer ? (
        <SheetContent initialFocus={initialFocus} className="p-4 data-[side=right]:w-[calc(100%-2rem)] data-[side=right]:sm:max-w-xl">{form}</SheetContent>
      ) : (
        <DialogContent initialFocus={initialFocus} className="max-h-[min(80dvh,640px)] sm:max-w-xl">{form}</DialogContent>
      )}
    </Dialog>
  )
}
