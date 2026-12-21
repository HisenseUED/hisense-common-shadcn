import { Badge } from "@/components/ui/badge"
import type { ProjectStatus } from "./projects"

/** Status is carried by the text; only "进行中" gets the tinted badge to stand out. */
export function StatusBadge({ status }: { status: ProjectStatus }) {
  return <Badge variant={status === "进行中" ? "secondary" : "outline"} className="whitespace-nowrap">{status}</Badge>
}
