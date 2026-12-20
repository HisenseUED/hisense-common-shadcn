import { Check, ChevronLeft, MoreHorizontal, SquarePen } from "lucide-react"
import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"
import { PageHeader } from "@/components/layout/PageHeader"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { IconButton } from "@/components/icon-button"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { findProject, formatDate, getActivities, getTasks, type Project } from "./projects"
import { StatusBadge } from "./StatusBadge"

export function DetailPage() {
  const project = findProject(useParams().id)
  if (!project) {
    return (
      <div className="space-y-3 py-16 text-center">
        <div role="status">
          <h1 className="text-xl font-semibold">项目不存在</h1>
          <p className="mt-1 text-sm text-muted-foreground">项目可能已被删除，或链接中的编号有误。</p>
        </div>
        <Button asChild variant="outline"><Link to="/examples/list">返回项目列表</Link></Button>
      </div>
    )
  }
  return <ProjectDetail project={project} />
}

function ProjectDetail({ project }: { project: Project }) {
  const navigate = useNavigate()
  const [confirmArchive, setConfirmArchive] = useState(false)
  const tasks = getTasks(project)
  const done = tasks.filter((task) => task.done).length
  const fields: [string, string][] = [
    ["项目编号", project.id],
    ["所属部门", project.department],
    ["负责人", project.owner],
    ["联系人邮箱", project.email],
    ["优先级", project.priority],
    ["进度", `${project.progress}%`],
    ["创建日期", project.created],
    ["最近更新", project.updated],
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
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link to="/examples/list"><ChevronLeft aria-hidden="true" />返回项目列表</Link>
      </Button>
      <PageHeader
        title={project.name}
        actions={(
          <>
            <Button asChild variant="outline"><Link to={`/examples/form?project=${project.id}`}><SquarePen aria-hidden="true" />编辑</Link></Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton type="button" variant="outline" label="更多操作"><MoreHorizontal aria-hidden="true" /></IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={copyId}>复制项目编号</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setConfirmArchive(true)}>归档项目</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      >
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <StatusBadge status={project.status} />
          <span>{project.id}</span>
          <span aria-hidden="true">·</span>
          <span>{project.department}</span>
          <span aria-hidden="true">·</span>
          <span>负责人 {project.owner}</span>
        </div>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="shadow-none">
            <CardHeader><CardTitle className="text-base">基本信息</CardTitle></CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {fields.map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-muted-foreground">{label}</dt>
                    <dd className="mt-1 break-all text-sm font-medium">{value}</dd>
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <dt className="text-sm text-muted-foreground">项目说明</dt>
                  <dd className="mt-1 text-sm leading-6">{project.description}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          <Card className="shadow-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">关联任务</CardTitle>
              <span className="text-sm text-muted-foreground">已完成 {done} / {tasks.length}</span>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              <Table aria-label="关联任务">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col" className="pl-6">任务</TableHead>
                    <TableHead scope="col" className="hidden sm:table-cell">负责人</TableHead>
                    <TableHead scope="col">截止日期</TableHead>
                    <TableHead scope="col" className="pr-6">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell className="pl-6 font-medium">{task.title}</TableCell>
                      <TableCell className="hidden sm:table-cell">{task.owner}</TableCell>
                      <TableCell>{formatDate(task.due)}</TableCell>
                      <TableCell className="pr-6">
                        <Badge variant={task.done ? "secondary" : "outline"} className="gap-1 whitespace-nowrap">
                          {task.done && <Check aria-hidden="true" className="size-3" />}
                          {task.done ? "已完成" : "未开始"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <Card className="h-fit shadow-none">
          <CardHeader><CardTitle className="text-base">操作记录</CardTitle></CardHeader>
          <CardContent>
            <ol className="relative space-y-6 border-l pl-6">
              {getActivities(project).map((activity) => (
                <li key={activity.id} className="relative">
                  <span aria-hidden="true" className="absolute -left-[29px] top-1.5 size-2.5 rounded-full bg-primary ring-4 ring-background" />
                  <p className="text-sm"><span className="font-medium">{activity.actor}</span> {activity.action}</p>
                  <time className="mt-1 block text-xs text-muted-foreground">{activity.time}</time>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
      <AlertDialog open={confirmArchive} onOpenChange={setConfirmArchive}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>归档“{project.name}”？</AlertDialogTitle>
            <AlertDialogDescription>归档后项目不再出现在列表中。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              toast.success("项目已归档", { description: "本次操作用于演示，列表数据不变。" })
              navigate("/examples/list")
            }}>归档</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
