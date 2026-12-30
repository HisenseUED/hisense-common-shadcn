import { lazy, useState } from "react"
import { Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"
import { projects as initialProjects, saveProjectData, type ProjectStore } from "@/pages/examples/projects"

// Each page loads on demand so heavy dependencies (recharts, forms) stay out of the first screen.
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage").then((m) => ({ default: m.DashboardPage })))
const TrainingPage = lazy(() => import("@/pages/training/TrainingPage"))
const OperationsPage = lazy(() => import("@/pages/operations/OperationsPage"))
const FaqPage = lazy(() => import("@/pages/faq/FaqPage"))
const FilesPage = lazy(() => import("@/pages/files/FilesPage"))
const ListPage = lazy(() => import("@/pages/examples/ListPage").then((m) => ({ default: m.ListPage })))
const DetailPage = lazy(() => import("@/pages/examples/DetailPage").then((m) => ({ default: m.DetailPage })))
const BasicFormPage = lazy(() => import("@/pages/examples/BasicFormPage"))
const ResultPage = lazy(() => import("@/pages/result/ResultPage"))
const SettingsPage = lazy(() => import("@/pages/examples/SettingsPage").then((m) => ({ default: m.SettingsPage })))
const StatusPage = lazy(() => import("@/pages/status/StatusPage").then((m) => ({ default: m.StatusPage })))

export function App() {
  const [projects, setProjects] = useState(initialProjects)
  const saveProject: ProjectStore["saveProject"] = (fields, project) => {
    const today = new Date().toLocaleDateString("sv-SE")
    setProjects((current) => saveProjectData(current, fields, today, project))
  }
  const store = { projects, saveProject }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage {...store} />} />
        <Route path="examples/training" element={<TrainingPage />} />
        <Route path="examples/operations" element={<OperationsPage />} />
        <Route path="examples/files/:folder?" element={<FilesPage />} />
        <Route path="examples/faq" element={<FaqPage />} />
        <Route path="examples/list" element={<ListPage {...store} />} />
        <Route path="examples/projects/:id" element={<DetailPage {...store} />} />
        <Route path="examples/basic-form" element={<BasicFormPage />} />
        <Route path="examples/settings" element={<SettingsPage />} />
        <Route path="result/success" element={<ResultPage type="success" />} />
        <Route path="result/failure" element={<ResultPage type="failure" />} />
        <Route path="status/forbidden" element={<StatusPage type="forbidden" />} />
        <Route path="status/coming-soon" element={<StatusPage type="coming-soon" />} />
        <Route path="*" element={<StatusPage type="not-found" />} />
      </Route>
    </Routes>
  )
}
