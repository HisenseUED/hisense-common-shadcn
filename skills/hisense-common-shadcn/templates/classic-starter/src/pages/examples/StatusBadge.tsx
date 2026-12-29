import { Badge } from "@/components/ui/badge"
import type { ProjectStatus } from "./projects"

type Status = ProjectStatus | "未开始"

const statusStyles: Record<Status, string> = {
  进行中: "bg-info/10 text-info-foreground",
  未开始: "bg-muted text-muted-foreground",
  草稿: "bg-muted text-muted-foreground",
  已暂停: "bg-warning/10 text-warning-foreground",
  已完成: "bg-success/10 text-success-foreground",
}

export function StatusBadge({ status }: { status: Status }) {
  return <Badge variant="outline" className={`border-transparent ${statusStyles[status]}`}>{status}</Badge>
}
