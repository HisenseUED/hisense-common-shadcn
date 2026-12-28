import { lazy } from "react"
import { Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/layout/AppShell"

// Each page loads on demand so heavy dependencies (recharts, forms) stay out of the first screen.
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage").then((m) => ({ default: m.DashboardPage })))
const TrainingPage = lazy(() => import("@/pages/training/TrainingPage"))
const OperationsPage = lazy(() => import("@/pages/operations/OperationsPage"))
const FilesPage = lazy(() => import("@/pages/files/FilesPage"))
const ListPage = lazy(() => import("@/pages/examples/ListPage").then((m) => ({ default: m.ListPage })))
const DetailPage = lazy(() => import("@/pages/examples/DetailPage").then((m) => ({ default: m.DetailPage })))
const FormPage = lazy(() => import("@/pages/examples/FormPage").then((m) => ({ default: m.FormPage })))
const BasicFormPage = lazy(() => import("@/pages/examples/BasicFormPage"))
const ResultPage = lazy(() => import("@/pages/result/ResultPage"))
const SettingsPage = lazy(() => import("@/pages/examples/SettingsPage").then((m) => ({ default: m.SettingsPage })))
const StatusPage = lazy(() => import("@/pages/status/StatusPage").then((m) => ({ default: m.StatusPage })))

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="examples/training" element={<TrainingPage />} />
        <Route path="examples/operations" element={<OperationsPage />} />
        <Route path="examples/files" element={<FilesPage />} />
        <Route path="examples/list" element={<ListPage />} />
        <Route path="examples/projects/:id" element={<DetailPage />} />
        <Route path="examples/form" element={<FormPage />} />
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
