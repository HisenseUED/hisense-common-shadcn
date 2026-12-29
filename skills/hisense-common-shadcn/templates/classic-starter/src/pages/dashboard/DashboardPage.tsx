import type { ProjectStore } from "@/pages/examples/projects"
import { KpiCards } from "./KpiCards"
import { ProjectsTable } from "./ProjectsTable"
import { Reminders } from "./Reminders"
import { TaskFlow } from "./TaskFlow"

export function DashboardPage(store: ProjectStore) {
  return (
    <div className="flex min-w-0 flex-col gap-4 md:gap-6">
      <KpiCards />
      <TaskFlow />
      <Reminders />
      <ProjectsTable {...store} />
    </div>
  )
}
