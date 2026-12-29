import { MoreHorizontal, SquarePen } from "lucide-react"
import { useState, type ReactNode } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/PageHeader"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { IconButton } from "@/components/icon-button"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { RecordTable, recordTableFrame } from "@/components/layout/RecordTable"
import { TableCell, TableHead, TableRow } from "@/components/ui/table"
import { formatDate, getActivities, getTasks, type Project, type ProjectStore } from "./projects"
import { ProjectForm } from "./ProjectForm"
import { StatusBadge } from "./StatusBadge"

export function DetailPage({ projects, saveProject }: ProjectStore) {
  const { id } = useParams()
  const project = projects.find((item) => item.id === id)
  if (!project) {
    return (
      <div className="space-y-3 py-16 text-center">
        <PageHeader title="项目不存在" description="项目可能已被删除，或链接中的编号有误。" />
        <Button variant="outline" nativeButton={false} render={<Link role="link" to="/examples/list" />}>返回列表</Button>
      </div>
    )
  }
  return <ProjectDetail project={project} saveProject={saveProject} />
}

function ProjectDetail({ project, saveProject }: { project: Project; saveProject: ProjectStore["saveProject"] }) {
  const [editing, setEditing] = useState(false)
  const navigate = useNavigate()
  const [confirmArchive, setConfirmArchive] = useState(false)
  const tasks = getTasks(project)
  const done = tasks.filter((task) => task.done).length
  const fields: [string, ReactNode][] = [
    ["项目编号", project.id],
    ["部门", project.department],
    ["负责人", project.owner],
    ["状态", <StatusBadge key="status" status={project.status} />],
    ["进度", `${project.progress}%`],
    ["最近更新", project.updated],
    ["创建日期", project.created],
    ["优先级", project.priority],
    ["联系人邮箱", project.email],
  ]

  async function copyId() {
    try {
      await navigator.clipboard.writeText(project.id)
      toast.success("已复制项目编号")
    } catch {
      toast.error("复制失败", { description: `请手动复制：${project.id}` })
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        backTo="/examples/list"
        backLabel="返回列表"
        actions={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger render={<IconButton type="button" variant="outline" label="更多操作"><MoreHorizontal aria-hidden="true" /></IconButton>} />
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={copyId}>复制项目编号</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => setConfirmArchive(true)}>归档项目</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" onClick={() => setEditing(true)}><SquarePen aria-hidden="true" />编辑</Button>
          </>
        }
        description="查看项目基本信息、关联任务和操作记录。数据为模拟数据。"
      />
      <section className="space-y-4">
        <h2 className="text-base font-medium">基本信息</h2>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 break-words text-sm font-medium">{value}</dd>
            </div>
          ))}
          <div className="col-span-full">
            <dt className="text-sm text-muted-foreground">项目说明</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">{project.description || "—"}</dd>
          </div>
        </dl>
      </section>
      <Separator />
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-medium">关联任务</h2>
          <span className="text-sm text-muted-foreground">已完成 {done} / {tasks.length}</span>
        </div>
        <div className={recordTableFrame}>
          <RecordTable
            aria-label="关联任务"
            header={(
              <>
                <TableHead scope="col">任务</TableHead>
                <TableHead scope="col">负责人</TableHead>
                <TableHead scope="col">截止日期</TableHead>
                <TableHead scope="col">状态</TableHead>
              </>
            )}
          >
            {tasks.map((task) => (
              <TableRow key={task.id} className="motion-reduce:transition-none">
                <TableCell className="font-medium">{task.title}</TableCell>
                <TableCell>{task.owner}</TableCell>
                <TableCell>{formatDate(task.due)}</TableCell>
                <TableCell>
                  <StatusBadge status={task.done ? "已完成" : "未开始"} />
                </TableCell>
              </TableRow>
            ))}
          </RecordTable>
        </div>
      </section>
      <Separator />
      <section className="space-y-4">
        <h2 className="text-base font-medium">操作记录</h2>
        <ol className="relative space-y-6 border-l pl-6">
          {getActivities(project).map((activity) => (
            <li key={activity.id} className="relative -mx-2 -my-1 px-2 py-1 rounded-md transition-colors hover:bg-muted/50 motion-reduce:transition-none">
              <span aria-hidden="true" className="absolute -left-[21px] top-2.5 size-2.5 rounded-full bg-primary ring-4 ring-background" />
              <p className="text-sm"><span className="font-medium">{activity.actor}</span> {activity.action}</p>
              <time className="mt-1 block text-xs text-muted-foreground">{activity.time}</time>
            </li>
          ))}
        </ol>
      </section>
      {editing && (
        <ProjectForm project={project} saveProject={saveProject} onSaved={() => setEditing(false)} onCancel={() => setEditing(false)} />
      )}
      <AlertDialog open={confirmArchive} onOpenChange={setConfirmArchive}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>归档“{project.name}”？</AlertDialogTitle>
            <AlertDialogDescription>归档后项目不再出现在列表中。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => {
              toast.success("项目已归档", { description: "本次操作用于演示，列表数据不变。" })
              navigate("/examples/list")
            }}>归档</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
